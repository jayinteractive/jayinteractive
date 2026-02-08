# CLAUDE.md - AI Assistant Guide for jayinteractive

## Project Overview

This is an **Octopress** blog (v2.0) — a static site blogging framework built on top of **Jekyll**. The site is published to GitHub Pages at `http://jayinteractive.github.com`. The entire stack is Ruby-based, using Jekyll for site generation, Compass/Sass for styling, and Rake for build automation.

## Tech Stack

- **Ruby** 1.9.3-p194 (see `.rbenv-version` / `.rvmrc`)
- **Jekyll** ~0.12 — static site generator
- **Compass** ~0.12.2 / **Sass** ~3.1 — CSS preprocessor
- **Sinatra** ~1.3.3 — local preview server (via Rack)
- **rdiscount** ~1.6.8 — Markdown processor
- **Liquid** ~2.3.0 — template engine
- **Rake** ~0.9 — build task runner
- **Bundler** — dependency management

## Directory Structure

```
.
├── _config.yml          # Jekyll configuration (site settings, 3rd-party integrations)
├── Rakefile             # Build, preview, deploy tasks (~300 lines)
├── Gemfile / .lock      # Ruby dependencies
├── config.rb            # Compass configuration
├── config.ru            # Rack server for preview
├── source/              # Jekyll source content
│   ├── _posts/          # Blog posts (Markdown/Textile)
│   ├── _includes/       # HTML partials (head, footer, nav, asides, etc.)
│   ├── _layouts/        # Page layouts (default, post, page, category_index)
│   ├── javascripts/     # JS files (octopress.js, twitter.js, github.js, etc.)
│   ├── images/          # Static images
│   ├── assets/          # Media assets (jwplayer, etc.)
│   ├── blog/archives/   # Archive index page
│   ├── index.html       # Blog homepage with pagination
│   └── atom.xml         # RSS feed template
├── sass/                # Sass source stylesheets
│   ├── base/            # Layout, typography, theme, utilities, solarized
│   ├── partials/        # Header, footer, nav, blog, sidebar, syntax, etc.
│   ├── custom/          # Override colors, fonts, layout, styles here
│   └── screen.scss      # Main entry stylesheet
├── plugins/             # Jekyll plugins (Ruby) — 23 files
│   ├── pygments_code.rb # Syntax highlighting
│   ├── category_generator.rb
│   ├── sitemap_generator.rb
│   └── ...              # Gist, blockquote, video, image tags, etc.
├── .themes/classic/     # Octopress classic theme (template source)
├── public/              # Generated output (gitignored)
└── _deploy/             # Deployment staging (gitignored)
```

## Key Rake Commands

| Command | Description |
|---------|-------------|
| `rake install[theme]` | Install a theme (defaults to `classic`) |
| `rake generate` | Compile Sass via Compass, then run Jekyll to build `public/` |
| `rake watch` | Watch for changes, auto-regenerate (Jekyll + Compass) |
| `rake preview` | Start local preview server on port 4000 |
| `rake new_post["Title"]` | Create a new blog post in `source/_posts/` |
| `rake new_page["path"]` | Create a new page |
| `rake deploy` | Deploy site (default: GitHub Pages push) |
| `rake gen_deploy` | Generate then deploy in one step |
| `rake clean` | Clear `.pygments-cache`, `.gist-cache`, `.sass-cache` |
| `rake isolate[post]` | Isolate a single post for faster generation |
| `rake integrate` | Restore all stashed posts after isolation |

## Build Pipeline

1. `compass compile` converts `sass/` into `source/stylesheets/screen.css`
2. `jekyll` processes `source/` through Liquid templates and plugins, outputs to `public/`
3. Preview: Rack/Sinatra serves `public/` on `localhost:4000`

## Deployment

- **Default**: GitHub Pages via `rake push` (commits `public/` to `_deploy/`, force-pushes to `master` branch)
- **Rsync**: Available via `rake rsync` (SSH credentials configured in Rakefile)
- **Heroku**: Supported (see `.slugignore`)

## Configuration

- **Site settings**: `_config.yml` — title, URL, permalink structure, pagination, sidebar modules, 3rd-party service keys
- **Compass/Sass**: `config.rb` — output paths and compression
- **Custom styling**: Edit files in `sass/custom/` (`_colors.scss`, `_fonts.scss`, `_layout.scss`, `_styles.scss`) — these are the intended customization points
- **Custom HTML**: Edit files in `source/_includes/custom/` for head, header, footer, navigation, and sidebar overrides

## Content Conventions

- Blog posts go in `source/_posts/` with filename format: `YYYY-MM-DD-title.markdown`
- Posts use YAML front matter (`layout`, `title`, `date`, `comments`, `categories`)
- Use `rake new_post["My Title"]` to scaffold posts correctly
- Pages use `rake new_page["about/index.markdown"]`
- Permalink pattern: `/blog/:year/:month/:day/:title/`

## Plugin System

All plugins are in `plugins/` as Ruby files. Key plugins:
- **pygments_code.rb** / **code_block.rb** / **backtick_code_block.rb** — syntax highlighting
- **category_generator.rb** — auto-generates category archive pages
- **sitemap_generator.rb** — generates `sitemap.xml`
- **gist_tag.rb** — embed GitHub Gists
- **image_tag.rb** / **video_tag.rb** — media embedding
- **octopress_filters.rb** — custom Liquid filters (date formatting, excerpts, etc.)

## Git Workflow

- **`source`** branch: contains the Octopress source (this is the main working branch)
- **`master`** branch: contains the generated `public/` output for GitHub Pages deployment
- The `public/` and `_deploy/` directories are gitignored
- Never commit generated output to the source branch

## Important Notes for AI Assistants

- This is a **legacy Ruby project** (Ruby 1.9.3). Be mindful of syntax and gem compatibility.
- Do not modify files in `.themes/` — customize via `sass/custom/` and `source/_includes/custom/` instead.
- The `public/` directory is generated output; never edit it directly.
- Pygments is set to `false` in `_config.yml` — the project uses `pygments.rb` gem instead of system Python pygments.
- When creating posts, always use the `rake new_post` task or follow the exact filename/front-matter conventions.
- Third-party integrations (Twitter, GitHub, Disqus, Google Analytics) are configured in `_config.yml` — many are currently unconfigured (blank values).
