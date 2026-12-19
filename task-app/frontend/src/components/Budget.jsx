import { useState, useEffect, useCallback } from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'
import {
  getTransactions, createTransaction, updateTransaction, deleteTransaction,
  getMonthlySummary, getBudgetLimits, saveBudgetLimit, deleteBudgetLimit,
  getRecurringTransactions, createRecurringTransaction, updateRecurringTransaction,
  deleteRecurringTransaction, generateRecurring
} from '../api/transactions'
import ConfirmDialog from './ConfirmDialog'
import styles from './Budget.module.css'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const INCOME_CATEGORIES = ['給与', '副業', 'ボーナス', 'その他収入']
const EXPENSE_CATEGORIES = ['食費', '交通費', '日用品', '娯楽', '住居費', '光熱費', '通信費', '医療費', 'その他']
const CATEGORY_COLORS = {
  '食費': '#e53e3e', '交通費': '#3182ce', '日用品': '#d69e2e', '娯楽': '#805ad5',
  '住居費': '#dd6b20', '光熱費': '#38a169', '通信費': '#00b5d8', '医療費': '#d53f8c', 'その他': '#718096'
}

function formatCurrency(amount) {
  return '¥' + amount.toLocaleString()
}

function getBudgetStatus(pct) {
  if (pct > 100) return { cls: 'Over', label: '⚠ 予算を超過しました', color: '#e53e3e' }
  if (pct >= 80) return { cls: 'Danger', label: '⚠ まもなく予算に達します', color: '#dd6b20' }
  if (pct >= 50) return { cls: 'Warn', label: '予算の半分を超えました', color: '#d69e2e' }
  return { cls: 'Safe', label: '', color: '#38a169' }
}

export default function Budget() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [transactions, setTransactions] = useState([])
  const [monthlySummary, setMonthlySummary] = useState([])
  const [budgetLimits, setBudgetLimits] = useState([])
  const [recurringList, setRecurringList] = useState([])
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteType, setDeleteType] = useState('transaction')
  const [formError, setFormError] = useState('')
  const [tab, setTab] = useState('main')
  const [form, setForm] = useState({
    type: 'expense', category: '', amount: '', transactionDate: '', memo: ''
  })
  const [budgetForm, setBudgetForm] = useState({ category: '', monthlyLimit: '' })
  const [recurringForm, setRecurringForm] = useState({
    type: 'expense', category: '', amount: '', dayOfMonth: '', memo: ''
  })

  const [generated, setGenerated] = useState(new Set())

  const load = useCallback(async () => {
    try {
      const key = `${year}-${month}`
      if (!generated.has(key)) {
        await generateRecurring(year, month)
        setGenerated(prev => new Set(prev).add(key))
      }
      const data = await getTransactions(year, month)
      setTransactions(data)
    } catch { /* ignore */ }
  }, [year, month, generated])

  const loadExtras = useCallback(async () => {
    try {
      const [summary, limits, recurring] = await Promise.all([
        getMonthlySummary(6), getBudgetLimits(), getRecurringTransactions()
      ])
      setMonthlySummary(summary)
      setBudgetLimits(limits)
      setRecurringList(recurring)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => { loadExtras() }, [loadExtras])

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
  }

  const openAdd = () => {
    const today = `${year}-${String(month).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    setForm({ type: 'expense', category: '', amount: '', transactionDate: today, memo: '' })
    setFormError('')
    setModal('add')
  }

  const openEdit = (t) => {
    setForm({ id: t.id, type: t.type, category: t.category, amount: String(t.amount), transactionDate: t.transactionDate, memo: t.memo || '' })
    setFormError('')
    setModal('edit')
  }

  const handleSave = async () => {
    if (!form.category) { setFormError('カテゴリを選択してください'); return }
    if (!form.amount || Number(form.amount) < 1) { setFormError('金額を1円以上で入力してください'); return }
    if (!form.transactionDate) { setFormError('日付を入力してください'); return }
    const payload = { type: form.type, category: form.category, amount: Number(form.amount), transactionDate: form.transactionDate, memo: form.memo || null }
    try {
      if (modal === 'edit') await updateTransaction(form.id, payload)
      else await createTransaction(payload)
      setModal(null)
      load()
      loadExtras()
    } catch { setFormError('保存に失敗しました') }
  }

  const handleDelete = (id, type = 'transaction') => {
    setDeleteTarget(id)
    setDeleteType(type)
  }

  const executeDelete = async () => {
    const id = deleteTarget
    const type = deleteType
    setDeleteTarget(null)
    try {
      if (type === 'budget') { await deleteBudgetLimit(id); loadExtras() }
      else if (type === 'recurring') { await deleteRecurringTransaction(id); loadExtras() }
      else { await deleteTransaction(id); load(); loadExtras() }
    } catch { /* ignore */ }
  }

  const handleSaveBudget = async () => {
    if (!budgetForm.category) { setFormError('カテゴリを選択してください'); return }
    if (!budgetForm.monthlyLimit || Number(budgetForm.monthlyLimit) < 1) { setFormError('上限金額を入力してください'); return }
    try {
      await saveBudgetLimit({ category: budgetForm.category, monthlyLimit: Number(budgetForm.monthlyLimit) })
      setModal(null)
      loadExtras()
    } catch { setFormError('保存に失敗しました') }
  }

  const handleSaveRecurring = async () => {
    if (!recurringForm.category) { setFormError('カテゴリを選択してください'); return }
    if (!recurringForm.amount || Number(recurringForm.amount) < 1) { setFormError('金額を入力してください'); return }
    if (!recurringForm.dayOfMonth || Number(recurringForm.dayOfMonth) < 1 || Number(recurringForm.dayOfMonth) > 28) {
      setFormError('日付は1〜28の範囲で入力してください'); return
    }
    const payload = {
      type: recurringForm.type, category: recurringForm.category, amount: Number(recurringForm.amount),
      dayOfMonth: Number(recurringForm.dayOfMonth), memo: recurringForm.memo || null
    }
    try {
      if (modal === 'editRecurring') await updateRecurringTransaction(recurringForm.id, payload)
      else await createRecurringTransaction(payload)
      setModal(null)
      loadExtras()
    } catch { setFormError('保存に失敗しました') }
  }

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const recurringCategories = recurringForm.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = income - expense

  const categoryTotals = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc }, {})

  const totalExpense = Object.values(categoryTotals).reduce((s, v) => s + v, 0)

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [{
      data: Object.values(categoryTotals),
      backgroundColor: Object.keys(categoryTotals).map(c => CATEGORY_COLORS[c] || '#718096'),
      borderWidth: 2, borderColor: '#fff'
    }]
  }

  const pieOptions = {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed
            const pct = totalExpense > 0 ? Math.round((val / totalExpense) * 100) : 0
            return `${ctx.label}: ${formatCurrency(val)} (${pct}%)`
          }
        }
      },
      legend: {
        position: 'bottom',
        labels: {
          generateLabels: (chart) => {
            const data = chart.data
            return data.labels.map((label, i) => {
              const val = data.datasets[0].data[i]
              const pct = totalExpense > 0 ? Math.round((val / totalExpense) * 100) : 0
              return {
                text: `${label} ${pct}%`,
                fillStyle: data.datasets[0].backgroundColor[i],
                strokeStyle: '#fff',
                lineWidth: 1,
                index: i
              }
            })
          }
        }
      }
    }
  }

  const barData = {
    labels: monthlySummary.map(s => `${s.month}月`),
    datasets: [
      { label: '収入', data: monthlySummary.map(s => s.income), backgroundColor: 'rgba(56, 161, 105, 0.7)', borderRadius: 4 },
      { label: '支出', data: monthlySummary.map(s => s.expense), backgroundColor: 'rgba(229, 62, 62, 0.7)', borderRadius: 4 }
    ]
  }

  const barOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: { y: { beginAtZero: true, ticks: { callback: v => '¥' + v.toLocaleString() } } }
  }

  const deleteMessage = deleteType === 'budget' ? 'この予算設定を削除しますか？'
    : deleteType === 'recurring' ? 'この固定費を削除しますか？'
    : 'この取引を削除しますか？'

  return (
    <div className={styles.budget}>
      <div className={styles.monthNav}>
        <button className={styles.navBtn} onClick={prevMonth}>◀</button>
        <h2 className={styles.monthTitle}>{year}年{month}月</h2>
        <button className={styles.navBtn} onClick={nextMonth}>▶</button>
      </div>

      <div className={styles.summary}>
        <div className={`${styles.summaryCard} ${styles.incomeCard}`}>
          <span className={styles.summaryLabel}>収入</span>
          <span className={styles.summaryAmount}>{formatCurrency(income)}</span>
        </div>
        <div className={`${styles.summaryCard} ${styles.expenseCard}`}>
          <span className={styles.summaryLabel}>支出</span>
          <span className={styles.summaryAmount}>{formatCurrency(expense)}</span>
        </div>
        <div className={`${styles.summaryCard} ${styles.balanceCard}`}>
          <span className={styles.summaryLabel}>残高</span>
          <span className={styles.summaryAmount}>{formatCurrency(balance)}</span>
        </div>
      </div>

      {/* Budget warnings with stages */}
      {budgetLimits.length > 0 && (
        <div className={styles.warnings}>
          {budgetLimits.map(bl => {
            const spent = categoryTotals[bl.category] || 0
            const pct = Math.round((spent / bl.monthlyLimit) * 100)
            const status = getBudgetStatus(pct)
            return (
              <div key={bl.id} className={`${styles.warningBar} ${styles['warning' + status.cls]}`}>
                <div className={styles.warningInfo}>
                  <span className={styles.warningCategory}>{bl.category}</span>
                  <span>{formatCurrency(spent)} / {formatCurrency(bl.monthlyLimit)}（{pct}%）</span>
                </div>
                <div className={styles.progressTrack}>
                  <div className={styles.progressFill} style={{ width: `${Math.min(pct, 100)}%`, background: status.color }} />
                </div>
                {status.label && <span className={styles.statusLabel} style={{ color: status.color }}>{status.label}</span>}
              </div>
            )
          })}
        </div>
      )}

      {/* 2 tabs: 収支 / 設定 */}
      <div className={styles.subTabs}>
        <button className={`${styles.subTab} ${tab === 'main' ? styles.subTabActive : ''}`} onClick={() => setTab('main')}>📋 収支</button>
        <button className={`${styles.subTab} ${tab === 'settings' ? styles.subTabActive : ''}`} onClick={() => setTab('settings')}>⚙️ 設定</button>
      </div>

      {/* ===== 収支タブ: 取引一覧 + グラフ ===== */}
      {tab === 'main' && (
        <>
          <div className={styles.tableHeader}>
            <h3>取引一覧</h3>
            <button className={styles.addBtn} onClick={openAdd}>＋ 追加</button>
          </div>

          {/* Category summary chips */}
          {Object.keys(categoryTotals).length > 0 && (
            <div className={styles.categorySummary}>
              {Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]).map(([cat, total]) => (
                <div key={cat} className={styles.categoryChip}>
                  <span className={styles.categoryDot} style={{ background: CATEGORY_COLORS[cat] || '#718096' }} />
                  <span>{cat}</span>
                  <span className={styles.categoryAmount}>{formatCurrency(total)}</span>
                </div>
              ))}
            </div>
          )}

          {transactions.length === 0 ? (
            <p className={styles.empty}>この月の取引はありません</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr><th>日付</th><th>種別</th><th>カテゴリ</th><th>金額</th><th>メモ</th><th></th></tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id} className={t.type === 'income' ? styles.incomeRow : styles.expenseRow}>
                    <td>{t.transactionDate}</td>
                    <td><span className={t.type === 'income' ? styles.typeBadgeIncome : styles.typeBadgeExpense}>{t.type === 'income' ? '収入' : '支出'}</span></td>
                    <td>{t.category}</td>
                    <td className={styles.amountCell}>{t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}</td>
                    <td className={styles.memoCell}>{t.memo || ''}</td>
                    <td className={styles.actions}>
                      <button className={styles.editBtn} onClick={() => openEdit(t)}>✏️</button>
                      <button className={styles.deleteActionBtn} onClick={() => handleDelete(t.id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Charts inline */}
          <div className={styles.chartsGrid}>
            <div className={styles.chartCard}>
              <h3>カテゴリ別支出</h3>
              {Object.keys(categoryTotals).length > 0 ? (
                <div className={styles.pieWrap}><Pie data={pieData} options={pieOptions} /></div>
              ) : <p className={styles.chartEmpty}>支出データがありません</p>}
            </div>
            <div className={styles.chartCard}>
              <h3>月別収支推移（過去6ヶ月）</h3>
              {monthlySummary.length > 0 ? (
                <div className={styles.barWrap}><Bar data={barData} options={barOptions} /></div>
              ) : <p className={styles.chartEmpty}>データがありません</p>}
            </div>
          </div>
        </>
      )}

      {/* ===== 設定タブ: 予算設定 + 繰り返し取引 ===== */}
      {tab === 'settings' && (
        <>
          {/* Budget limits section */}
          <div className={styles.settingsSection}>
            <div className={styles.tableHeader}>
              <h3>💰 予算設定</h3>
              <button className={styles.addBtn} onClick={() => {
                setBudgetForm({ category: '', monthlyLimit: '' })
                setFormError('')
                setModal('budget')
              }}>＋ 追加</button>
            </div>
            <p className={styles.settingsNote}>
              カテゴリごとに月間の上限金額を設定できます。<br />
              上限に近づくと段階的にお知らせが表示されます（50%・80%・100%）。
            </p>
            {budgetLimits.length === 0 ? (
              <p className={styles.emptySmall}>予算が設定されていません</p>
            ) : (
              <table className={styles.table}>
                <thead><tr><th>カテゴリ</th><th>上限金額</th><th>今月の支出</th><th>残り</th><th></th></tr></thead>
                <tbody>
                  {budgetLimits.map(bl => {
                    const spent = categoryTotals[bl.category] || 0
                    const remaining = bl.monthlyLimit - spent
                    return (
                      <tr key={bl.id}>
                        <td>{bl.category}</td>
                        <td>{formatCurrency(bl.monthlyLimit)}</td>
                        <td>{formatCurrency(spent)}</td>
                        <td className={remaining < 0 ? styles.overAmount : styles.okAmount}>{formatCurrency(remaining)}</td>
                        <td className={styles.actions}>
                          <button className={styles.deleteActionBtn} onClick={() => handleDelete(bl.id, 'budget')}>🗑️</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Recurring section */}
          <div className={styles.settingsSection}>
            <div className={styles.tableHeader}>
              <h3>🔄 固定費登録</h3>
              <button className={styles.addBtn} onClick={() => {
                setRecurringForm({ type: 'expense', category: '', amount: '', dayOfMonth: '', memo: '' })
                setFormError('')
                setModal('addRecurring')
              }}>＋ 追加</button>
            </div>
            <p className={styles.settingsNote}>
              家賃・給与・定期券など、毎月決まった金額を登録しておくと、<br />
              月が変わるたびに自動で取引一覧に追加されます。<br />
              毎回入力する手間が省けます。日付は1〜28日で指定できます。
            </p>
            {recurringList.length === 0 ? (
              <p className={styles.emptySmall}>繰り返し取引はありません</p>
            ) : (
              <table className={styles.table}>
                <thead><tr><th>種別</th><th>カテゴリ</th><th>金額</th><th>毎月</th><th>メモ</th><th></th></tr></thead>
                <tbody>
                  {recurringList.map(r => (
                    <tr key={r.id}>
                      <td><span className={r.type === 'income' ? styles.typeBadgeIncome : styles.typeBadgeExpense}>{r.type === 'income' ? '収入' : '支出'}</span></td>
                      <td>{r.category}</td>
                      <td className={styles.amountCell}>{formatCurrency(r.amount)}</td>
                      <td>{r.dayOfMonth}日</td>
                      <td className={styles.memoCell}>{r.memo || ''}</td>
                      <td className={styles.actions}>
                        <button className={styles.editBtn} onClick={() => {
                          setRecurringForm({ id: r.id, type: r.type, category: r.category, amount: String(r.amount), dayOfMonth: String(r.dayOfMonth), memo: r.memo || '' })
                          setFormError('')
                          setModal('editRecurring')
                        }}>✏️</button>
                        <button className={styles.deleteActionBtn} onClick={() => handleDelete(r.id, 'recurring')}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* Transaction modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>{modal === 'edit' ? '取引を編集' : '取引を追加'}</h3>
            <div className={styles.typeToggle}>
              <button className={`${styles.typeBtn} ${form.type === 'expense' ? styles.typeBtnActive : ''}`}
                onClick={() => setForm(f => ({ ...f, type: 'expense', category: '' }))}>支出</button>
              <button className={`${styles.typeBtn} ${form.type === 'income' ? styles.typeBtnActiveIncome : ''}`}
                onClick={() => setForm(f => ({ ...f, type: 'income', category: '' }))}>収入</button>
            </div>
            <label className={styles.label}>カテゴリ</label>
            <select className={styles.select} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">選択してください</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className={styles.label}>金額（円）</label>
            <input type="number" className={styles.input} value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} min="1" placeholder="0" />
            <label className={styles.label}>日付</label>
            <input type="date" className={styles.input} value={form.transactionDate} onChange={e => setForm(f => ({ ...f, transactionDate: e.target.value }))} />
            <label className={styles.label}>メモ（任意）</label>
            <input type="text" className={styles.input} value={form.memo} onChange={e => setForm(f => ({ ...f, memo: e.target.value }))} placeholder="メモを入力" />
            {formError && <p className={styles.formError}>{formError}</p>}
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModal(null)}>キャンセル</button>
              <button className={styles.btnSave} onClick={handleSave}>保存</button>
            </div>
          </div>
        </div>
      )}

      {/* Budget limit modal */}
      {modal === 'budget' && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>予算を設定</h3>
            <label className={styles.label}>カテゴリ</label>
            <select className={styles.select} value={budgetForm.category} onChange={e => setBudgetForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">選択してください</option>
              {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className={styles.label}>月間上限額（円）</label>
            <input type="number" className={styles.input} value={budgetForm.monthlyLimit} onChange={e => setBudgetForm(f => ({ ...f, monthlyLimit: e.target.value }))} min="1" placeholder="30000" />
            {formError && <p className={styles.formError}>{formError}</p>}
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModal(null)}>キャンセル</button>
              <button className={styles.btnSave} onClick={handleSaveBudget}>保存</button>
            </div>
          </div>
        </div>
      )}

      {/* Recurring modal */}
      {(modal === 'addRecurring' || modal === 'editRecurring') && (
        <div className={styles.overlay} onClick={() => setModal(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>{modal === 'editRecurring' ? '固定費を編集' : '固定費を追加'}</h3>
            <div className={styles.typeToggle}>
              <button className={`${styles.typeBtn} ${recurringForm.type === 'expense' ? styles.typeBtnActive : ''}`}
                onClick={() => setRecurringForm(f => ({ ...f, type: 'expense', category: '' }))}>支出</button>
              <button className={`${styles.typeBtn} ${recurringForm.type === 'income' ? styles.typeBtnActiveIncome : ''}`}
                onClick={() => setRecurringForm(f => ({ ...f, type: 'income', category: '' }))}>収入</button>
            </div>
            <label className={styles.label}>カテゴリ</label>
            <select className={styles.select} value={recurringForm.category} onChange={e => setRecurringForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">選択してください</option>
              {recurringCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className={styles.label}>金額（円）</label>
            <input type="number" className={styles.input} value={recurringForm.amount} onChange={e => setRecurringForm(f => ({ ...f, amount: e.target.value }))} min="1" placeholder="0" />
            <label className={styles.label}>毎月の日付（1〜28日）</label>
            <input type="number" className={styles.input} value={recurringForm.dayOfMonth} onChange={e => setRecurringForm(f => ({ ...f, dayOfMonth: e.target.value }))} min="1" max="28" placeholder="25" />
            <label className={styles.label}>メモ（任意）</label>
            <input type="text" className={styles.input} value={recurringForm.memo} onChange={e => setRecurringForm(f => ({ ...f, memo: e.target.value }))} placeholder="家賃、定期券など" />
            {formError && <p className={styles.formError}>{formError}</p>}
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModal(null)}>キャンセル</button>
              <button className={styles.btnSave} onClick={handleSaveRecurring}>保存</button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog message={deleteMessage} onConfirm={executeDelete} onCancel={() => setDeleteTarget(null)} />
      )}
    </div>
  )
}
