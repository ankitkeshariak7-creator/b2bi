const users = [
  {
    id: 'admin',
    username: 'admin',
    password: 'password', // In production, hash passwords
    email: 'testuser@example.com'
  }
];

async function findUserByUsername(username) {
  return users.find((user) => user.username === username);
}

async function authenticate(username, password) {
  const user = await findUserByUsername(username);
  if (user && user.password === password) {
    return user;
  }
  return null;
}

module.exports = { findUserByUsername, authenticate };
