import { useState } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchGitHubStats = async (username) => {
    setLoading(true);
    setError("");

    try {
      // Fetch user data
      const userResponse = await fetch(
        `https://api.github.com/users/${username}`
      );
      if (!userResponse.ok) {
        throw new Error("User not found");
      }
      const userData = await userResponse.json();

      // Fetch repositories
      const reposResponse = await fetch(
        `https://api.github.com/users/${username}/repos?per_page=100`
      );
      const reposData = await reposResponse.json();

      // Calculate stats
      const totalStars = reposData.reduce(
        (sum, repo) => sum + repo.stargazers_count,
        0
      );
      const totalForks = reposData.reduce(
        (sum, repo) => sum + repo.forks_count,
        0
      );
      const languages = {};

      reposData.forEach((repo) => {
        if (repo.language) {
          languages[repo.language] = (languages[repo.language] || 0) + 1;
        }
      });

      const topLanguages = Object.entries(languages)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5);

      setUserStats({
        ...userData,
        totalStars,
        totalForks,
        totalRepos: reposData.length,
        topLanguages,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      fetchGitHubStats(username.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-4 md:p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl p-6 md:p-8">
        <h1 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-8">
          GitHub Stats Checker
        </h1>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-4 mb-8"
        >
          <input
            type="text"
            placeholder="Enter GitHub username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-lg focus:outline-none focus:border-blue-500 transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
          >
            {loading ? "Loading..." : "Get Stats"}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-center">
            Error: {error}
          </div>
        )}

        {userStats && (
          <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row items-center gap-6 mb-8 p-6 bg-gray-50 rounded-2xl">
              <img
                src={userStats.avatar_url}
                alt={userStats.login}
                className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-blue-500 shadow-lg"
              />
              <div className="text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                  {userStats.name || userStats.login}
                </h2>
                <p className="text-gray-600 text-lg mb-2">@{userStats.login}</p>
                {userStats.bio && (
                  <p className="text-gray-700 italic mb-2">{userStats.bio}</p>
                )}
                {userStats.location && (
                  <p className="text-gray-600 mb-1">📍 {userStats.location}</p>
                )}
                {userStats.blog && (
                  <p className="text-gray-600">
                    🔗{" "}
                    <a
                      href={userStats.blog}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-700 hover:underline"
                    >
                      {userStats.blog}
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl text-center hover:shadow-lg transition-shadow">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Public Repos
                </h3>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">
                  {userStats.public_repos}
                </p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl text-center hover:shadow-lg transition-shadow">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Followers
                </h3>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">
                  {userStats.followers}
                </p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl text-center hover:shadow-lg transition-shadow">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Following
                </h3>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">
                  {userStats.following}
                </p>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-xl text-center hover:shadow-lg transition-shadow">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Total Stars
                </h3>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">
                  {userStats.totalStars}
                </p>
              </div>
              <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-xl text-center hover:shadow-lg transition-shadow">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Total Forks
                </h3>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">
                  {userStats.totalForks}
                </p>
              </div>
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl text-center hover:shadow-lg transition-shadow">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  Member Since
                </h3>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">
                  {new Date(userStats.created_at).getFullYear()}
                </p>
              </div>
            </div>

            {userStats.topLanguages.length > 0 && (
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-gray-800 text-center mb-4">
                  Top Languages
                </h3>
                <div className="flex flex-wrap gap-3 justify-center">
                  {userStats.topLanguages.map(([language, count]) => (
                    <div
                      key={language}
                      className="bg-white px-4 py-2 rounded-full border-2 border-gray-200 hover:border-blue-300 transition-colors flex items-center gap-2"
                    >
                      <span className="font-semibold text-gray-800">
                        {language}
                      </span>
                      <span className="text-gray-600 text-sm">
                        {count} repos
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
