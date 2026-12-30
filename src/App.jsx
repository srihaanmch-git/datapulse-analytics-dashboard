
import { useState, useEffect, useCallback } from 'react'
import './App.css'

const API_URL = 'https://datapulse-flask-api.onrender.com'

const chartDataByPeriod = {
  '7': [35, 55, 42, 70, 48, 82, 62],
  '30': [35, 55, 42, 70, 48, 82, 62, 95, 68, 78, 55, 100],
  '90': [45, 60, 52, 75, 65, 85, 70, 95, 80, 88, 72, 100],
}

const chartLabelsByPeriod = {
  '7': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  '30': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  '90': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

function App() {
  const [period, setPeriod] = useState('30')
  const [searchTerm, setSearchTerm] = useState('')
  const [apiStats, setApiStats] = useState(null)
  const [apiError, setApiError] = useState('')
  const [orders, setOrders] = useState([])
  const [ordersError, setOrdersError] = useState('')
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingOrders, setLoadingOrders] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [savingOrder, setSavingOrder] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const [newOrder, setNewOrder] = useState({
    customer: '',
    product: '',
    amount: '',
    status: 'Completed',
  })

  // Load dashboard statistics
  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/stats`)
      if (!response.ok) throw new Error('Unable to load statistics')
      const data = await response.json()
      setApiStats(data)
      setApiError('')
    } catch (error) {
      setApiError(error.message)
    } finally {
      setLoadingStats(false)
    }
  }, [])

  // Load orders
  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/orders`)
      if (!response.ok) throw new Error('Unable to load orders')
      const data = await response.json()
      setOrders(Array.isArray(data) ? data : [])
      setOrdersError('')
    } catch (error) {
      setOrdersError(error.message)
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
    fetchOrders()
  }, [fetchStats, fetchOrders])

  // Update form fields
  const handleInputChange = (event) => {
    const { name, value } = event.target

    setNewOrder((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Save new order
  const handleAddOrder = async (event) => {
    event.preventDefault()

    setFormError('')
    setFormSuccess('')

    if (
      !newOrder.customer.trim() ||
      !newOrder.product.trim() ||
      !newOrder.amount
    ) {
      setFormError('Please fill in all fields.')
      return
    }

    if (!Number.isFinite(Number(newOrder.amount)) || Number(newOrder.amount) <= 0) {
      setFormError('Please enter a valid amount greater than zero.')
      return
    }

    setSavingOrder(true)

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: newOrder.customer.trim(),
          product: newOrder.product.trim(),
          amount: Number(newOrder.amount),
          status: newOrder.status,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not save the order.')
      }

      setFormSuccess('New order added successfully!')

      setNewOrder({
        customer: '',
        product: '',
        amount: '',
        status: 'Completed',
      })

      // Refresh dashboard data
      await Promise.all([fetchStats(), fetchOrders()])

    } catch (error) {
      setFormError(error.message)
    } finally {
      setSavingOrder(false)
    }
  }

  const stats = apiStats
    ? [
        {
          title: 'Total Revenue',
          value: `£${Number(apiStats.revenue).toLocaleString('en-GB', {
            minimumFractionDigits: 2,
          })}`,
          change: '+12.8%',
          icon: '£',
        },
        {
          title: 'Total Customers',
          value: Number(apiStats.customers).toLocaleString('en-GB'),
          change: '+8.2%',
          icon: '👥',
        },
        {
          title: 'Total Orders',
          value: Number(apiStats.orders).toLocaleString('en-GB'),
          change: '+5.4%',
          icon: '📦',
        },
        {
          title: 'Growth Rate',
          value: `${apiStats.growth}%`,
          change: '+3.1%',
          icon: '↗',
        },
      ]
    : []

  const chartData = chartDataByPeriod[period]
  const chartLabels = chartLabelsByPeriod[period]

  const filteredActivities = orders.filter((item) =>
    (item.customer || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.product || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.status || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2 className="logo">◈ DataPulse</h2>

        <p className="nav-heading">MENU</p>

        <nav>
          <a className="active" href="#dashboard">▦ Dashboard</a>
          <a href="#analytics">▥ Analytics</a>
          <a href="#customers">♙ Customers</a>
          <a href="#orders">▤ Orders</a>
          <a href="#reports">▧ Reports</a>
        </nav>

        <div className="sidebar-bottom">
          <a href="#settings">⚙ Settings</a>

          <div className="profile">
            <div className="avatar">DC</div>
            <div>
              <strong>DataPulse Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening with your business.</p>
          </div>

          <div className="topbar-actions">
            <select
              className="date-button"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>

            <button
              className="add-order-button"
              onClick={() => {
                setShowForm(true)
                setFormError('')
                setFormSuccess('')
              }}
            >
              + Add New Order
            </button>
          </div>
        </header>

        {apiError && <p className="error-message">{apiError}</p>}

        <section className="stats-grid">
          {loadingStats ? (
            <p>Loading dashboard statistics...</p>
          ) : stats.length > 0 ? (
            stats.map((stat) => (
              <div className="stat-card" key={stat.title}>
                <div className="stat-top">
                  <span>{stat.title}</span>
                  <span className="stat-icon">{stat.icon}</span>
                </div>
                <h2>{stat.value}</h2>
                <p>
                  <span className="positive">{stat.change}</span> vs last month
                </p>
              </div>
            ))
          ) : (
            <p>Statistics are currently unavailable.</p>
          )}
        </section>

        {showForm && (
          <section className="panel order-form-panel">
            <div className="panel-heading">
              <div>
                <h2>Add New Order</h2>
                <p>Enter the details of your new sale.</p>
              </div>

              <button
                type="button"
                className="close-form-button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddOrder} className="order-form">
              <label>
                Customer Name
                <input
                  type="text"
                  name="customer"
                  placeholder="Enter customer name"
                  value={newOrder.customer}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label>
                Product Name
                <input
                  type="text"
                  name="product"
                  placeholder="Enter product name"
                  value={newOrder.product}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label>
                Sale Amount (£)
                <input
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={newOrder.amount}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label>
                Order Status
                <select
                  name="status"
                  value={newOrder.status}
                  onChange={handleInputChange}
                >
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </label>

              {formError && <p className="error-message">{formError}</p>}
              {formSuccess && <p className="success-message">{formSuccess}</p>}

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-order-button"
                  disabled={savingOrder}
                >
                  {savingOrder ? 'Saving...' : 'Save Order'}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="content-grid">
          <div className="panel chart-panel" id="analytics">
            <div className="panel-heading">
              <div>
                <h2>Revenue Analytics</h2>
                <p>Monthly revenue performance</p>
              </div>
              <span className="chart-label">2026</span>
            </div>

            <div className="chart">
              <div className="y-labels">
                <span>£10k</span>
                <span>£7.5k</span>
                <span>£5k</span>
                <span>£2.5k</span>
                <span>£0</span>
              </div>

              <div className="chart-bars">
                {chartData.map((height, index) => (
                  <div className="bar-column" key={index}>
                    <div className="bar" style={{ height: `${height}%` }} />
                    <small>{chartLabels[index]}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <h2>Performance</h2>
            <p className="muted">Overall business growth</p>

            <div className="performance-circle">
              <div>
                <strong>76%</strong>
                <small>Performance</small>
              </div>
            </div>

            <p className="performance-note">
              Your business is performing well this month.
            </p>
          </div>
        </section>

        <section className="panel activity-panel" id="orders">
          <div className="panel-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer transactions</p>
            </div>

            <input
              type="text"
              className="search-input"
              placeholder="Search customers, products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {ordersError && <p className="error-message">{ordersError}</p>}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loadingOrders ? (
                  <tr><td colSpan="4">Loading orders...</td></tr>
                ) : filteredActivities.length > 0 ? (
                  filteredActivities.map((item) => (
                    <tr key={item.id}>
                      <td>{item.customer}</td>
                      <td>{item.product}</td>
                      <td>£{Number(item.amount).toFixed(2)}</td>
                      <td>
                        <span className={`status ${(item.status || '').toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">No matching orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
