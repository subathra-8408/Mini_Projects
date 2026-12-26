
async function load() {
  const config = await (await fetch('/api/config')).json();
  document.title = config.appName;
  document.getElementById('title').textContent = config.appName;
  const badge = document.getElementById('badge');
  badge.textContent = config.environment;
  badge.className = config.environment;

  const notices = await (await fetch('/api/notices')).json();
  for (const notice of notices) {
    const item = document.createElement('li');
    item.textContent = notice.text;
    document.getElementById('list').appendChild(item);
  }
}
load();
