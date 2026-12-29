
import { useState, useEffect } from 'react'
import './App.css'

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

  // Fetch dashboard statistics from Flask
  useEffect(() => {
    fetch('https://datapulse-analytics-dashboard.onrender.com/api/stats')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Could not fetch dashboard data')
        }
        return response.json()
      })
      .then((data) => {
        setApiStats(data)
      })
      .catch((error) => {
        setApiError(error.message)
      })
  }, [])

  // Fetch orders from SQLite database
  useEffect(() => {
    fetch('https://datapulse-analytics-dashboard.onrender.com/api/orders')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Could not fetch orders')
        }
        return response.json()
      })
      .then((data) => {
        setOrders(data)
      })
      .catch((error) => {
        setOrdersError(error.message)
      })
  }, [])

  // Statistics cards from database
  const stats = apiStats
    ? [
        {
          title: 'Total Revenue',
          value: `£${Number(apiStats.revenue).toLocaleString('en-GB')}`,
          change: '+12.8%',
          icon: '£',
        },
        {
          title: 'Total Customers',
          value: apiStats.customers.toLocaleString('en-GB'),
          change: '+8.2%',
          icon: '👥',
        },
        {
          title: 'Total Orders',
          value: apiStats.orders.toLocaleString('en-GB'),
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

  // Search database orders
  const filteredActivities = orders.filter((item) =>
    item.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.status.toLowerCase().includes(searchTerm.toLowerCase())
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

        {/* Dashboard Header */}
        <header className="topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening with your business.</p>
          </div>

          <select
            className="date-button"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </header>

        {/* API Error */}
        {apiError && <p>{apiError}</p>}

        {/* Statistics Cards */}
        <section className="stats-grid">
          {stats.length > 0 ? (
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
            <p>Loading dashboard statistics...</p>
          )}
        </section>

        {/* Charts and Performance */}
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
                    <div
                      className="bar"
                      style={{ height: `${height}%` }}
                    />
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

        {/* Recent Orders */}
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

          {ordersError && <p>{ordersError}</p>}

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
                {filteredActivities.length > 0 ? (
                  filteredActivities.map((item) => (
                    <tr key={item.id}>
                      <td>{item.customer}</td>
                      <td>{item.product}</td>
                      <td>£{Number(item.amount).toFixed(2)}</td>
                      <td>
                        <span className={`status ${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">
                      {ordersError
                        ? 'Unable to load orders.'
                        : 'No matching orders found.'}
                    </td>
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
