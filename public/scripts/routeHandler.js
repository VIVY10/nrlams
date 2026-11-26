fetch('/api/users/dashboard', {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });
  