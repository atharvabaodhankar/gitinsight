import { useState } from 'react'
import './App.css'

function App() {
  const [username, setUsername] = useState('')
  const [userStats, setUserStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchGitHubStats = async (username) => {
    setLoading(true)
    setError('')
    
    try {
      // Fetch user data
      const userResponse = await fetch(`https://api.github.com/users/${username}`)
      if (!userResponse.ok) {
        throw new Error('User not found')
      }
      const userData = await userResponse.json()

      // Fetch repositories
      const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`)
      const reposData = await reposResponse.json()

      // Calculate stats
      const totalStars = reposData.reduce((sum, repo) => sum + repo.stargazers_count, 0)
      const totalForks = reposData.reduce((sum, repo) => sum + repo.forks_count, 0)
      const languages = {}
      
      reposData.forEach(repo => {
        if (repo.language) {
          languages[repo.language] = (languages[repo.language] || 0) + 1
        }
      })

      const topLanguages = Object.entries(languages)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)

      setUserStats({
        ...userData,
        totalStars,
        totalForks,
        totalRepos: reposData.length,
        topLanguages
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username.trim()) {
      fetchGitHubStats(username.trim())
    }
  }

  return (
    <div className="app">
      <div className="container">
        <h1>GitHub Stats Checker</h1>
        
        <form onSubmit={handleSubmit} className="search-form">
          <input
            type="text"
            placeholder="Enter GitHub username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="username-input"
          />
          <button type="submit" disabled={loading} className="search-btn">
            {loading ? 'Loading...' : 'Get Stats'}
          </button>
        </form>

        {error && <div className="error">Error: {error}</div>}

        {userStats && (
          <div className="stats-container">
            <div className="user-profile">
              <img src={userStats.avatar_url} alt={userStats.login} className="avatar" />
              <div className="user-info">
                <h2>{userStats.name || userStats.login}</h2>
                <p className="username">@{userStats.login}</p>
                {userStats.bio && <p className="bio">{userStats.bio}</p>}
                {userStats.location && <p className="location">📍 {userStats.location}</p>}
                {userStats.blog && (
                  <p className="website">
                    🔗 <a href={userStats.blog} target="_blank" rel="noopener noreferrer">
                      {userStats.blog}
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <h3>Public Repos</h3>
                <p className="stat-number">{userStats.public_repos}</p>
              </div>
              <div className="stat-card">
                <h3>Followers</h3>
                <p className="stat-number">{userStats.followers}</p>
              </div>
              <div className="stat-card">
                <h3>Following</h3>
                <p className="stat-number">{userStats.following}</p>
              </div>
              <div className="stat-card">
                <h3>Total Stars</h3>
                <p className="stat-number">{userStats.totalStars}</p>
              </div>
              <div className="stat-card">
                <h3>Total Forks</h3>
                <p className="stat-number">{userStats.totalForks}</p>
              </div>
              <div className="stat-card">
                <h3>Member Since</h3>
                <p className="stat-number">{new Date(userStats.created_at).getFullYear()}</p>
              </div>
            </div>

            {userStats.topLanguages.length > 0 && (
              <div className="languages-section">
                <h3>Top Languages</h3>
                <div className="languages-list">
                  {userStats.topLanguages.map(([language, count]) => (
                    <div key={language} className="language-item">
                      <span className="language-name">{language}</span>
                      <span className="language-count">{count} repos</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
