"""Minimal sanity test for the GitHub-hosted Python runner."""

import platform
import sys


def main() -> None:
    print(f"Python: {sys.version}")
    print(f"Platform: {platform.platform()}")
    assert 1 + 1 == 2
    print("PASS: basic Python execution works on the remote runner.")


if __name__ == "__main__":
    main()
