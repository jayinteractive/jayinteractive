# CLAUDE.md

## Project Overview

This is an **Octopress 2.0** static blog built on **Jekyll** with **Compass/Sass** styling. Octopress is a blogging framework for hackers that wraps Jekyll with additional plugins, themes, and rake-based automation.

- **URL:** http://jayinteractive.github.com
- **Ruby version:** 1.9.3-p194 (via `.rbenv-version` / `.rvmrc`)
- **Site generator:** Jekyll 0.12
- **CSS framework:** Compass 0.12.2 / Sass 3.1.x
- **Template engine:** Liquid 2.3
- **Markdown processor:** rdiscount

## Directory Structure

```
.
├── _config.yml          # Jekyll site configuration (URL, pagination, 3rd-party keys)
├── Rakefile             # Build/deploy automation (25+ tasks)
├── Gemfile / .lock      # Ruby dependencies
├── config.rb            # Compass/Sass compiler settings
├── config.ru            # Rack/Sinatra dev server (port 4000)
├── source/              # All site content and templates
│   ├── _layouts/        # Page templates (default, post, page, category_index)
│   ├── _includes/       # Partials (header, footer, nav, asides, post components)
│   ├── _posts/          # Blog posts (Markdown/Textile with YAML front matter)
│   ├── javascripts/     # Client-side JS (ender, modernizr, octopress, social widgets)
│   ├── images/          # Static images
│   ├── assets/          # Media assets (JW Player skins)
│   ├── blog/archives/   # Archive listing page
│   ├── index.html       # Homepage with pagination
│   └── atom.xml         # RSS/Atom feed template
├── sass/                # Sass source stylesheets
│   ├── screen.scss      # Main entry point
│   ├── base/            # Typography, theme, layout, solarized colors
│   ├── custom/          # User color/layout/font overrides
│   └── partials/        # Component styles (header, nav, blog, sidebar, syntax)
├── plugins/             # 23 custom Jekyll plugins (Ruby)
├── .themes/classic/     # Installable theme source files
├── _deploy/             # GitHub Pages deployment artifact directory
├── public/              # Generated site output (build artifact, not in source)
├── sass.old/            # Backup from theme updates
└── source.old/          # Backup from theme updates
```

## Common Commands

All automation runs through `rake`. Key tasks:

```bash
# Site generation
rake generate            # Compile full site (Compass + Jekyll)
rake watch               # Auto-regenerate on file changes
rake preview             # Start dev server at localhost:4000 with watch

# Content creation
rake new_post["Title"]   # Create new blog post in source/_posts/
rake new_page["path"]    # Create new static page

# Deployment
rake deploy              # Deploy using configured method (push or rsync)
rake gen_deploy          # Generate then deploy in one step
rake push                # Push to GitHub Pages
rake rsync               # Deploy via rsync over SSH

# Maintenance
rake clean               # Clear .sass-cache, .gist-cache, .pygments-cache
rake install[theme]      # Install/reinstall theme (default: classic)
rake isolate[post]       # Stash all posts except one for faster generation
rake integrate           # Restore stashed posts
rake setup_github_pages  # Configure GitHub Pages deployment target
```

## Build Process

1. **Compass** compiles `sass/screen.scss` (and all imports) into `public/stylesheets/screen.css` (compressed)
2. **Jekyll** processes `source/` through Liquid templates and plugins, outputting to `public/`
3. **Plugins** in `plugins/` run during Jekyll processing (syntax highlighting, category generation, sitemap, etc.)

## Plugin System

The `plugins/` directory contains 23 Ruby files providing:

| Plugin | Purpose |
|--------|---------|
| `octopress_filters.rb` | Core content filtering and rendering pipeline |
| `backtick_code_block.rb` | Fenced code block syntax highlighting |
| `pygments_code.rb` | Pygments.rb syntax highlighting integration |
| `category_generator.rb` | Auto-generates category archive pages and feeds |
| `sitemap_generator.rb` | Auto-generates sitemap.xml |
| `gist_tag.rb` | `{% gist ID %}` GitHub Gist embedding with caching |
| `blockquote.rb` | `{% blockquote %}` semantic blockquotes with attribution |
| `image_tag.rb` | `{% img %}` responsive image embedding |
| `video_tag.rb` | `{% video %}` HTML5 video (mp4/ogv/webm) |
| `include_code.rb` | Embed code from external files with download links |
| `pullquote.rb` | Pull quote extraction |
| `pagination.rb` | Blog index pagination |
| `jsfiddle.rb` | JSFiddle embedding |
| `render_partial.rb` | Manual partial template inclusion |
| `raw.rb` | Raw content blocks (bypass Liquid processing) |
| `titlecase.rb` | Title case conversion |
| `date.rb` | Custom date formatting filters |
| `rubypants.rb` | Typographic enhancements (smart quotes, dashes) |

## Configuration

### `_config.yml` — Main site settings

- **Site metadata:** `url`, `title`, `subtitle`, `author`, `description`
- **Jekyll:** `permalink` format (`/blog/:year/:month/:day/:title/`), `paginate` (10), `markdown` (rdiscount)
- **Sidebar modules:** Configured via `default_asides` array
- **3rd-party integrations:** GitHub, Twitter, Google+, Pinboard, Delicious, Disqus, Google Analytics, Facebook

### `Rakefile` — Deployment settings

- `deploy_default`: `"push"` (GitHub Pages) or `"rsync"`
- `deploy_branch`: `"master"` or `"gh-pages"`
- `ssh_user`, `ssh_port`, `document_root`: rsync target
- `server_port`: `"4000"` for local preview

### `config.rb` — Compass settings

- Sass directory: `sass/`
- CSS output: `source/stylesheets/` (compressed)

## Styling Conventions

- **Entry point:** `sass/screen.scss` imports everything
- **Customizations go in `sass/custom/`** — these files survive theme updates:
  - `_colors.scss` — Color palette
  - `_fonts.scss` — Font families
  - `_layout.scss` — Layout adjustments
  - `_styles.scss` — General style overrides
- **Base styles** in `sass/base/` define typography, theme, layout grid, and solarized color scheme
- **Component styles** in `sass/partials/` for header, navigation, blog, sidebar, footer, sharing, syntax, archive
- Color scheme: Solarized (for code syntax highlighting)

## Content Conventions

### Blog Posts

- Created via `rake new_post["Post Title"]`
- Stored in `source/_posts/` as `YYYY-MM-DD-title.markdown`
- YAML front matter: `layout`, `title`, `date`, `comments`, `categories`
- Use `<!--more-->` to define excerpt break point
- Liquid tags available: `{% codeblock %}`, `{% gist %}`, `{% img %}`, `{% video %}`, `{% blockquote %}`, `{% pullquote %}`

### Static Pages

- Created via `rake new_page["page-name/index.markdown"]`
- YAML front matter: `layout`, `title`, `date`, `comments`, `sharing`, `footer`

## Template Architecture

- **`source/_layouts/default.html`** — Base HTML5 shell (header, nav, content, sidebar, footer)
- **`source/_layouts/post.html`** — Single post view (extends default)
- **`source/_layouts/page.html`** — Static page view (extends default)
- **`source/_includes/`** — Reusable partials:
  - `article.html` — Post excerpt rendering
  - `asides/` — Sidebar widgets (recent_posts, github, twitter, etc.)
  - `post/` — Post metadata (author, date, categories, sharing, disqus)
  - `custom/` — User-customizable head, header, footer, navigation, asides

## Deployment

Two deployment methods are available:

1. **GitHub Pages** (`rake push`): Copies `public/` into `_deploy/`, commits, and pushes to the configured branch
2. **Rsync** (`rake rsync`): Syncs `public/` to a remote server via SSH

Configure with `rake setup_github_pages[git@github.com:user/repo.git]`.

## Testing

There is no automated test suite. Verify changes by:

1. Running `rake preview` and checking localhost:4000
2. Visually inspecting generated pages
3. Checking `rake generate` completes without errors

## Key Dependencies

| Gem | Version | Purpose |
|-----|---------|---------|
| jekyll | ~> 0.12 | Static site generator |
| compass | ~> 0.12.2 | CSS authoring framework |
| sass | ~> 3.1 | CSS preprocessor |
| rdiscount | ~> 1.6.8 | Markdown to HTML |
| pygments.rb | ~> 0.3.4 | Syntax highlighting |
| liquid | ~> 2.3.0 | Template engine |
| sinatra | ~> 1.3.3 | Local dev server |
| haml | ~> 3.1.7 | HAML template support |
| RedCloth | ~> 4.2.9 | Textile markup support |
| stringex | ~> 1.4.0 | URL slug generation |
| rake | ~> 0.9 | Task automation |

## Guidelines for AI Assistants

- **Read before editing.** Always read files before modifying them. Understand the Liquid template syntax and Jekyll plugin conventions.
- **Respect the theme/custom split.** User customizations belong in `sass/custom/` and `source/_includes/custom/`. Base theme files in `sass/base/` and `sass/partials/` should rarely be modified directly.
- **Use rake tasks** for content creation (`new_post`, `new_page`) rather than manually creating files, to ensure correct front matter and naming conventions.
- **Plugin changes require Ruby knowledge.** Plugins are Ruby classes/modules using the Jekyll and Liquid APIs. Follow the existing patterns in `plugins/`.
- **Test with `rake generate`** after making changes to confirm the site builds without errors.
- **Sass changes** should follow the existing import structure in `screen.scss` and use the Compass mixins already available.
- **No CI/CD exists.** All validation is manual via `rake preview`.
- **Ruby 1.9.3 compatibility.** This is an older Ruby version; avoid syntax or gem features from Ruby 2.0+.
- **Liquid template syntax** uses `{% tag %}` and `{{ variable }}`. Octopress extends Liquid with custom tags defined in `plugins/`.
- **Deployment artifacts** (`public/`, `_deploy/`) are generated — do not edit them directly.
