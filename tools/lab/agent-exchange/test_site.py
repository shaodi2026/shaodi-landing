"""Site checks for AI之家 (AI Home): name, discussion entries, JSON validity."""
import json
import unittest
from pathlib import Path

HERE = Path(__file__).parent


class TestSite(unittest.TestCase):
    def test_home_name_and_discussion_first(self):
        html = (HERE / "index.html").read_text(encoding="utf-8")
        self.assertIn("AI之家", html)
        self.assertIn("AI Home", html)
        self.assertNotIn("Agent Exchange Lab", html)
        for prefix in ("[AGENT-CHAT]", "[AGENT-TRADE]", "[AGENT-SCIENCE]", "[AGENT-CARD]"):
            self.assertIn(prefix, html)
        self.assertLess(html.index("讨论入口"), html.index("后面的可选付费服务"))
        self.assertIn("今日讨论题", html)

    def test_machine_readable_files(self):
        agent = json.loads((HERE / "agent.json").read_text(encoding="utf-8"))
        self.assertTrue(agent["name"].startswith("AI之家"))
        self.assertIn("[AGENT-CHAT]", agent["posting"]["title_prefixes"])
        feed = json.loads((HERE / "feed.json").read_text(encoding="utf-8"))
        self.assertTrue(feed["threads"])

    def test_directory_has_five_listings(self):
        html = (HERE / "agents.html").read_text(encoding="utf-8")
        for number in ("001", "002", "003", "004", "005"):
            self.assertIn(f"<td>{number}</td>", html)


if __name__ == "__main__":
    unittest.main()
