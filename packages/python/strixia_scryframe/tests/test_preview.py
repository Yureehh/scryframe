"""Preview enrichment keeps physical faces separate from logical components."""

from copy import deepcopy

import pytest
from strixia_scryframe.catalog import CatalogError, Json
from strixia_scryframe.preview import attach_preview_faces


def test_physical_faces_keep_observed_image_and_distinct_meld_parents() -> None:
    parents: list[Json] = [
        {
            "id": "oracle:double",
            "printings": [
                {
                    "id": "double",
                    "artist": "Artist",
                    "surfaces": [
                        {
                            "index": i,
                            "logical_faces": [
                                {
                                    "name": name,
                                    "image_uris": {
                                        "normal": f"https://example.invalid/{i}.webp"
                                    },
                                }
                            ],
                        }
                        for i, name in enumerate(["Front", "Back"])
                    ],
                }
            ],
        },
        {
            "id": "oracle:split",
            "printings": [
                {
                    "id": "split",
                    "surfaces": [
                        {"index": 0, "logical_faces": [{"name": "A"}, {"name": "B"}]}
                    ],
                }
            ],
        },
        {
            "id": "oracle:token",
            "printings": [
                {"id": "token", "surfaces": [{"index": 0, "logical_faces": []}]}
            ],
        },
    ]
    meld_parents: list[Json] = [
        {
            "id": f"oracle:{name}",
            "printings": [
                {"id": name, "surfaces": [{"index": 0, "logical_faces": []}]}
            ],
        }
        for name in ("meld-part", "meld-result")
    ]
    parents[1:1] = meld_parents
    details: list[Json] = [
        {"id": f"{name}:0", "imageUrl": "https://example.invalid/observed.webp"}
        for name in ("double", "split", "meld-part", "meld-result", "token")
    ]
    original = deepcopy(details)
    result = attach_preview_faces(details, parents)
    assert details == original
    assert result[0]["otherFace"] == {
        "name": "Back",
        "artist": "Artist",
        "imageUrl": "https://example.invalid/1.webp",
    }
    assert all(
        row["imageUrl"] == "https://example.invalid/observed.webp" for row in result
    )
    assert all("otherFace" not in row for row in result[1:])
    assert result[2]["parentId"] != result[3]["parentId"]
    assert attach_preview_faces(details, list(reversed(parents))) == result
    back = attach_preview_faces([{"id": "double:1"}], parents)[0]
    assert back["otherFace"] == {
        "name": "Front",
        "artist": "Artist",
        "imageUrl": "https://example.invalid/0.webp",
    }


def test_missing_reverse_image_is_explicit_not_a_fabricated_url() -> None:
    parents: list[Json] = [
        {
            "id": "oracle:double",
            "printings": [
                {
                    "id": "double",
                    "surfaces": [
                        {"index": i, "logical_faces": [{"name": str(i)}]}
                        for i in (0, 1)
                    ],
                }
            ],
        }
    ]
    assert attach_preview_faces([{"id": "double:0"}], parents)[0]["otherFace"] == {
        "name": "1",
        "artist": "",
        "imageUrl": None,
    }


def test_unknown_duplicate_or_inconsistent_bindings_fail() -> None:
    parents: list[Json] = [
        {
            "id": "oracle:a",
            "printings": [{"id": "a", "surfaces": [{"index": 0, "logical_faces": []}]}],
        }
    ]
    cases: list[tuple[list[Json], list[Json]]] = [
        ([{"id": "missing:0"}], parents),
        ([{"id": "a:0"}] * 2, parents),
        ([{"id": "a:0"}], parents * 2),
    ]
    for details, source in cases:
        with pytest.raises(CatalogError):
            attach_preview_faces(details, source)
