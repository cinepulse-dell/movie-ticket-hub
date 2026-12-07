# CinePulse - Movie Ticket Hub

A single-page cinema booking site for Pakistani, Indian and Hollywood films, with all
prices in Pakistani rupees. Plain HTML, CSS and JavaScript - no build step, no server.

## What is in this folder

| File | What it is |
| --- | --- |
| `index.html` | The whole page (films, showtimes, booking popup) |
| `styles.css` | All styling |
| `script.js` | Search, language filters, seat and price logic |
| `images/` | The real film posters |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are |

---

## Put it online with GitHub Pages (this is how you get a link without freebuff.site)

You will get a link like:

`https://YOUR-USERNAME.github.io/movie-ticket-hub/`

### Steps

1. Go to **github.com** and sign in (make a free account if you do not have one).
2. Click the **+** at the top right, then **New repository**.
   - Repository name: `movie-ticket-hub`
   - Visibility: **Public**
   - Leave "Add a README file" unticked.
   - Click **Create repository**.
3. On the next page click the link **uploading an existing file**.
4. Drag these into the browser window:
   - `index.html`, `styles.css`, `script.js`, `README.md`
   - the whole **images** folder (drag the folder itself, not the files inside it)
   - `.nojekyll` if your computer shows it (it is a hidden file - optional, the site works without it)

   Then click **Commit changes**.
5. Click **Settings** (top of the repository), then **Pages** in the left sidebar.
   - Under "Build and deployment", set Source to **Deploy from a branch**
   - Branch: **main**, folder: **/ (root)**, then **Save**
6. Wait 1-2 minutes and refresh that page. GitHub will show:

   **Your site is live at https://YOUR-USERNAME.github.io/movie-ticket-hub/**

That is the link you hand in. It has no freebuff.site in it, and the repository is the
"using Git" part your teacher asked for.

---

## Optional: use it with Git on your computer

This folder already contains a Git repository with one commit. If you have Git installed:

```bash
cd movie-ticket-hub
git remote add origin https://github.com/YOUR-USERNAME/movie-ticket-hub.git
git branch -M main
git push -u origin main
```

Then every change you make goes through a commit:

```bash
git add .
git commit -m "Update showtimes and prices"
git push
```

GitHub Pages redeploys itself about a minute after each push.

---

## Notes

- Prices and showtimes are sample data. To change them, open `index.html` and edit the
  `data-silver`, `data-gold`, `data-recliner` and `data-cinema` attributes on each
  `<article class="movie-card">`, and the showtime buttons inside it.
- Do not rename or move the `images` folder, or the posters will stop loading.
- The site must be a plain static site on GitHub Pages (no backend), which it is.

---

## Run it with Docker

The site ships with a `Dockerfile` (nginx serving the static files) and a
`docker-compose.yml`.

```bash
docker compose up --build -d      # build + start in the background
```

Open **http://localhost:8080**. Without compose:

```bash
docker build -t cinepulse-movie-hub:latest .
docker run -d --name cinepulse-movie-hub -p 8080:80 cinepulse-movie-hub:latest
```

Useful commands:

```bash
docker logs -f cinepulse-movie-hub        # web server log
docker inspect --format '{{.State.Health.Status}}' cinepulse-movie-hub   # health
docker stop cinepulse-movie-hub && docker rm cinepulse-movie-hub         # stop
```

What the image does: serves `index.html`, CSS and JS with gzip, keeps `/images/*`
cached for 30 days, sends basic security headers, and has a health check that curls `/`.

---

## CI with Jenkins

`Jenkinsfile` is a declarative pipeline with three stages:

1. **Build image** - `docker build`, tagged `cinepulse-movie-hub:BUILD_NUMBER` and `:latest`
2. **Smoke test** - starts the image on port 8081, then checks the page contains "CinePulse",
   that `styles.css` and `script.js` load, and that two posters return HTTP 200
3. **Deploy** - replaces the running container on port 8080, and fails the build if the
   site does not answer within 60 seconds

### Setting it up

1. Start Jenkins with Docker (one command):

   ```bash
   docker run -d --name jenkins -p 8090:8080 -p 50000:50000 \
     -v jenkins_home:/var/jenkins_home \
     -v /var/run/docker.sock:/var/run/docker.sock \
     jenkins/jenkins:lts-jdk17
   ```

   Open http://localhost:8090 and unlock it with:

   ```bash
   docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
   ```

2. Install the suggested plugins and create an admin user.
3. **New Item** -> **Pipeline**, name it `cinepulse-movie-hub`.
4. In the Pipeline section choose **Pipeline script from SCM**:
   - SCM: **Git**
   - Repository URL: `https://github.com/YOUR-USERNAME/movie-ticket-hub.git`
   - Branch: `*/main`
   - Script path: `Jenkinsfile`
   Save.
5. Click **Build Now**. Each stage shows up in the build page, the console log contains the
   smoke test output, and the site comes up on http://localhost:8080.

Notes:

- Jenkins needs access to Docker. Mounting `docker.sock` (as above) is fine for a project;
  on a real server add the `jenkins` user to the `docker` group instead.
- Every build replaces the container, so exactly one copy is always running.
- If the Build stage fails straight away, it is the Jenkins agent that cannot run Docker,
  not the site.
