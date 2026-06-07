<!-- Copilot instructions for AI coding agents working on this repo -->

# Repo-specific guidance for AI assistants

Purpose: Help an AI be productive in this portfolio + small ML utility repo.

Big picture

- This repo is primarily a static portfolio website (root `index.html`, images, `projects/`) plus small utilities under `tools/` for building a tiny image-classifier dataset and training/inference using PyTorch.
- Data flow: `tools/download_with_icrawler.py` -> `data/raw/<class>/images` (ImageFolder layout) -> `tools/train_classifier.py` produces `models/<name>.pth` and `models/<name>.labels.txt` -> `tools/infer_classifier.py` consumes the `.pth` to classify images.

Key files and directories

- `index.html`: main static site (portfolio). Edit carefully — it's hand-crafted HTML/CSS.
- `tools/download_with_icrawler.py`: downloads images into `data/raw/<label>` folders. Uses `icrawler` and `Pillow`.
- `tools/train_classifier.py`: trains a ResNet-18 transfer-learning model. Expects `data/raw` in ImageFolder layout. Saves a checkpoint dict with keys `model_state` and `classes`.
- `tools/infer_classifier.py`: loads the checkpoint and runs top-K classification on one image or a folder. Supports `.jpg/.jpeg/.png/.bmp` images.
- `models/`: stores checkpoints like `veggie_resnet18.pth` and a sibling labels file `veggie_resnet18.labels.txt` (one class per line).

Common developer workflows (PowerShell examples)

- Download data: `python tools\download_with_icrawler.py --out data/raw --queries carrot potato tomato --per-class 300`
- Train model: `python tools\train_classifier.py --data data/raw --out models/veggie_resnet18.pth --epochs 5 --batch 32`
- Run inference on one image: `python tools\infer_classifier.py --model models/veggie_resnet18.pth --img some.jpg --topk 3`
- Run inference on a folder and write CSV: `python tools\infer_classifier.py --model models/veggie_resnet18.pth --folder some_folder --topk 2 --out predictions.csv`

Project-specific conventions

- Dataset: `data/raw/<class_name>/` (ImageFolder compatible). Training script uses `torchvision.datasets.ImageFolder` and writes `classes` in checkpoint.
- Checkpoint format: `torch.save({'model_state': model.state_dict(), 'classes': dataset.classes}, path)` — loaders expect this structure.
- Labels file: training script writes `<model>.labels.txt` (one class per line). Use it for quick human-readable mapping.
- Image handling: infer script accepts common raster formats and normalizes with ImageNet stats (Resize->CenterCrop->Normalize).

Dependencies & environment

- Python (3.8+ recommended), `torch`, `torchvision`, `Pillow`, `icrawler` for downloads. No automated tests or CI detected.
- If GPU is present, scripts auto-select `cuda` via `torch.cuda.is_available()`.

Guidance for code edits

- Be conservative editing UI in `index.html` — changes affect the public portfolio.
- For ML scripts, prefer minimal, testable changes: add CLI flags if needed and include usage examples in the module docstring (follow existing pattern).
- Preserve checkpoint shape and keys unless you update both `train_*` and `infer_*` consistently.
- When adding dependencies, update README and call out required `pip install` lines.

If you change training or infer behavior, include one-line examples in the top of the modified script (docstring) so maintainers and future agents can run them quickly.

Where to look for examples

- See `tools/train_classifier.py`, `tools/infer_classifier.py`, and `tools/download_with_icrawler.py` for canonical command-line patterns and argument names.
- See `models/veggie_resnet18.pth` and `models/veggie_resnet18.labels.txt` as concrete artifacts produced by the training script.

Next steps for maintainers

- Tell the agent whether you want tests or CI added, or whether modifying the site is permissible. Ask the agent to update this file if workflows or file locations change.

If anything above is unclear or missing, reply with the specific area you want expanded (examples, more file references, or a CI recommendation).
