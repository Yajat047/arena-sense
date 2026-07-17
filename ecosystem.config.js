// PM2 process definitions for ArenaSense.
// Deploy: pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "arenasense-web",
      cwd: __dirname,
      script: "node_modules/.bin/next",
      args: "start -p 9002",
      env: {
        NODE_ENV: "production",
      },
    },
    {
      name: "arenasense-sim",
      cwd: __dirname,
      // venv interpreter — created via `python -m venv sim/venv`
      interpreter: "./sim/venv/bin/python",
      script: "sim/server.py",
      env: {
        SIM_PORT: "8787",
      },
    },
  ],
};
