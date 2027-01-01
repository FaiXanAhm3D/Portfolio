# How to Update This Portfolio

All portfolio content is stored in [`data.json`](data.json) and rendered dynamically by [`script.js`](script.js) inside [`index.html`](index.html). You do not need to edit HTML to add projects, posters, videos, carousels, or achievements, and there is no build step—pushing changes deploys directly to Vercel.

---

## File Overview

| File | Purpose |
| --- | --- |
| `data.json` | Single source of truth for Academics, Contact, Design Experience, Achievements, Tech Projects, and Design Showcase items. |
| `index.html` | Page shell, navigation, Tailwind styling, static hero/intro/footer text, and empty containers hydrated on load. |
| `script.js` | Fetches `/data.json`, handles client-side dynamic routing (History API), renders every section, and manages filters, carousels, lightbox, and email copy. |
| `vercel.json` | Rewrites extensionless routes (`/tech`, `/design`, `/design/posters`, etc.) to `/index.html` on Vercel while leaving static assets untouched. |
| `assets/` | Local images, video thumbnails, MP4 reels, and carousel slides referenced by relative paths in `data.json`. |

## Routes

| Route | View |
| --- | --- |
| `/` | Home |
| `/#contact` | Home (scrolled to Contact) |
| `/tech` | Tech projects |
| `/design` | Design showcase (All) |
| `/design/posters` | Design showcase (Posters) |
| `/design/videos` | Design showcase (Videos) |
| `/design/carousels` | Design showcase (Carousels) |

---

## `data.json` Structure

Top-level keys:

| Key | Type | Description |
| --- | --- | --- |
| `academics` | object | `degree`, `institution`, and `metrics` (array of strings). |
| `contact` | object | `email` string and `socials` array (`id`, `label`, `url`). |
| `designExperience` | array | Bullet points shown in the Experience card on the Design page (also accepts a single string). |
| `achievements` | object | Two arrays: `home` (Achievements & Involvement) and `design` (Design page Achievements). |
| `techProjects` | array | Tech project cards rendered on the Tech page. |
| `designItems` | array | All posters, videos, and carousels rendered on the Design page. |

> **JSON syntax tip:** Use double quotes (`"`) for keys and strings, keep paths relative (`assets/...`), and never leave a trailing comma after the last item in a list or object.

---

## Add a New Tech Project

1. Append a new object to the `techProjects` array in `data.json`.
2. Optional fields (`image`, `status`, `link`) can be left as `null`—when provided, they render automatically without layout changes.

```json
{
  "id": "my-new-project",
  "title": "Project Name",
  "category": "AI Engineering",
  "type": "project",
  "description": "One or two sentences describing what the project does and your role.",
  "tags": ["Python", "FastAPI", "PostgreSQL"],
  "image": null,
  "status": "In Progress",
  "link": "https://github.com/your-username/your-repo"
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `id` | Yes | Unique kebab-case identifier. |
| `title` | Yes | Card heading. |
| `category` | Yes | Logical grouping (e.g., `AI Engineering`, `Computer Vision`, `Backend`, `Web Development`). |
| `type` | Yes | `"project"`. |
| `description` | Yes | Short summary shown on the card. |
| `tags` | Yes | Array of tech stack pill labels. |
| `image` | No | Optional preview image path (or `null`). |
| `status` | No | Optional badge next to the title, e.g., `"Completed"` or `"In Progress"` (or `null`). |
| `link` | No | Optional external URL rendered as `View Project →` (or `null`). |

---

## Add a New Design Item

All design work lives inside the `designItems` array. The `type` field controls which subsection and card layout is used (`"poster"`, `"video"`, or `"carousel"`).

### 1. Add a Poster or Graphic (`"type": "poster"`)

1. Place the optimized image (preferably `.webp`) in `assets/posters/web/`.
2. Append this object to `designItems`:

```json
{
  "id": "unique-poster-id",
  "title": "Poster Title",
  "lightboxCaption": "Poster Title — Event or Client",
  "category": "posters",
  "type": "poster",
  "description": "Brief description of the artwork and context.",
  "tags": ["Hult Prize HITK"],
  "image": "assets/posters/web/my-poster.webp",
  "alt": "Descriptive alt text for accessibility",
  "ariaLabel": "Enlarge Poster Title",
  "link": null
}
```

### 2. Add a Vertical Video Reel (`"type": "video"`)

1. Place the `.mp4` in `assets/videos/` and its `.jpg`/`.webp` thumbnail in `assets/videos/thumbs/`.
2. Append this object to `designItems`:

```json
{
  "id": "unique-video-id",
  "title": "Reel Title",
  "category": "videos",
  "type": "video",
  "duration": "00:30",
  "description": "Short summary of the video edit.",
  "tags": ["Anonymous Legion"],
  "image": "assets/videos/thumbs/my-reel.jpg",
  "video": "assets/videos/my-reel.mp4",
  "link": null
}
```

### 3. Add a Carousel (`"type": "carousel"`)

1. Put the ordered slide images inside `assets/carousels/<your-carousel-folder>/`.
2. Append this object to `designItems` (make sure `id` is unique—navigation controls are wired automatically):

```json
{
  "id": "unique-carousel-id",
  "title": "Carousel Title",
  "category": "carousels",
  "type": "carousel",
  "description": "Overview of the carousel topic and client.",
  "tags": ["Anonymous Legion", "4:5 Carousel"],
  "image": "assets/carousels/my-carousel/slide-01.png",
  "link": null,
  "slides": [
    {
      "image": "assets/carousels/my-carousel/slide-01.png",
      "label": "Cover — Slide Title",
      "alt": "Carousel Title — Slide 1: Cover"
    },
    {
      "image": "assets/carousels/my-carousel/slide-02.png",
      "label": "Second Slide Label",
      "alt": "Carousel Title — Slide 2"
    }
  ]
}
```

---

## Update Achievements, Academics, Experience, or Contact

- **Achievements (`achievements.home` & `achievements.design`)**: Add objects with `id`, `title`, `description`, `category`, and `visible`. Set `"visible": false` to hide an entry without deleting it from `data.json`.
- **Design Experience (`designExperience`)**: Add or edit strings in the array (each renders as a bullet point).
- **Academics (`academics`)**: Update `degree`, `institution`, or items in `metrics`.
- **Contact (`contact`)**: Update `email` or add items to `socials` (`id`, `label`, `url`). Built-in brand icons exist for `github`, `linkedin`, `behance`, and `instagram`; any other `id` automatically uses a clean external-link icon.

---

## Preview Locally Before Pushing

Because this site fetches `/data.json` and uses client-side History API routing (`/tech`, `/design`, `/design/posters`, etc.), serve the folder with an SPA-aware local HTTP server so direct refreshes on `/tech` or `/design` resolve to `index.html`:

```bash
npx serve -s .
```

*(Plain `python -m http.server 8000` works on `/`, but will return 404 if you refresh directly on `/tech` or `/design`.)*

Then open the local URL printed in the terminal, check Home (`/`), Tech (`/tech`), Design (`/design`, `/design/posters`, `/design/videos`, `/design/carousels`), browser Back/Forward, filters, lightbox, and carousels, and verify there are no console errors.

## Deploy

The site remains 100% static with zero build steps. Commit and push to GitHub when ready, and Vercel will serve `index.html`, `script.js`, `data.json`, `vercel.json`, and `assets/` automatically.
