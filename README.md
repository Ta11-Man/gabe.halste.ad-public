# Reference of how it was made.

## How to run

```bash
make serve
```

_In the public directory_

## How to maintain

To rebuild:

```bash
# defined in Makefile
make
```

_In the parent directory_

Project pages are generated from `static/data.json` using `generate_projects.py` in the parent folder. The data is loaded into `content/projects/{folder}` for Hugo's benefit. The static assets are moved to `static/med/projects`. The template for the pages is in `layouts/projects/index.html`. To edit the main page, edit `static/index.md`.

## Steps Taken

- optimization
  - Image to AVIF via [Squoosh](https://squoosh.app)
  - CDN and scaling
  - Lazy Loading
  - Thumbor
- extension mapping
- shifting elements
- Hugo static page building template

## [Color Pallet](https://coolors.co/ede4b3-16407a-d3c11f-000000)

- #EDE4B3
- #16407A
- #D3C11F
- #000000

## Credits, content used:

- origami images
  - [Cloud](https://www.pinterest.com/pin/379850549819717181/)
  - [Fox](https://howaboutorange.blogspot.com/2013/05/another-origami-fox.html?m=1)
  - [Sun](https://www.instructables.com/Origami-Sun/)
  - [Ddakji](https://www.youtube.com/watch?v=wk3A9krM6dw)
  - [Cherry Tree](https://www.pinterest.com/pin/origami-cherry-blossom-tree-on-6x6-inch-canvas-artgaminet--341429215498576836/)
