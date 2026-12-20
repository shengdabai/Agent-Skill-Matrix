"""Root unittest entry point discovering product Python test suites."""
from pathlib import Path
import unittest


def load_tests(loader, standard_tests, pattern):
    product_tests = Path(__file__).resolve().parent.parent / "products" / "02-data-report-pro" / "scripts" / "tests"
    return loader.discover(start_dir=str(product_tests), top_level_dir=str(product_tests), pattern=pattern or "test_*.py")


if __name__ == "__main__":
    unittest.main()
