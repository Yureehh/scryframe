"""Private pilot data source for CardVision's existing extra_sources contract."""

import importlib
from typing import Any


def synthetic_negatives(context: Any) -> dict[str, list[dict[str, Any]]]:
    """Supply owned procedural backgrounds, never held-out artwork or real footage."""
    sources = importlib.import_module("cardvision.train_recognizer.sources")
    patches = sources.make_background_patches(256, 320, context.seed)
    return {
        "synthetic_negatives": [
            {
                "image": patch,
                "inner": [0, 0, 320, 320],
                "card_id": None,
                "group": "scryframe-procedural-backgrounds",
                "label": "not-card",
            }
            for patch in patches
        ]
    }
