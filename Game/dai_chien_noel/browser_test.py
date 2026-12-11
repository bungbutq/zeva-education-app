"""Optional browser smoke test. Requires Python Playwright and a Chromium install."""
import functools
import http.server
import os
from pathlib import Path
import threading

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def main():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        origin = f"http://127.0.0.1:{server.server_port}/"
        try:
            with sync_playwright() as pw:
                chrome = os.environ.get("NOEL_CHROMIUM")
                browser = pw.chromium.launch(executable_path=chrome, headless=True)
                page = browser.new_page(viewport={"width": 1368, "height": 838})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(origin)
                expect(page.get_by_role("heading", name="Sân nhà của tôi")).to_be_visible()
                expect(page.locator("html")).to_have_class("has-sprites")
                assert page.locator(".yard .sprite-wrap.pet").count() == 2
                assert page.locator(".yard .pet .sprite-art").first.evaluate(
                    "(element) => getComputedStyle(element).animationName"
                ) == "pet-wander"
                screenshot = os.environ.get("NOEL_SCREENSHOT")
                if screenshot:
                    page.screenshot(path=screenshot)

                page.get_by_role("button", name="Xây dựng", exact=True).click()
                page.get_by_role("button", name="Người tuyết", exact=True).click()
                head = page.locator('[data-key="head"]')
                expect(head).to_be_disabled()
                page.locator('[data-key="body"]').click()
                expect(page.get_by_role("img", name="Người tuyết đã lắp 1 bộ phận")).to_be_visible()
                expect(head).to_be_enabled()
                page.reload()
                page.get_by_role("button", name="Xây dựng", exact=True).click()
                page.get_by_role("button", name="Người tuyết", exact=True).click()
                expect(page.get_by_role("img", name="Người tuyết đã lắp 1 bộ phận")).to_be_visible()
                remaining = ["head", "leftArm", "rightArm", "button1", "button2", "button3", "scarf",
                             "nose", "leftEye", "rightEye", "mouth", "hat"]
                for key in remaining:
                    page.locator(f'[data-action="addSnowPart"][data-key="{key}"]').click()
                expect(page.get_by_role("dialog")).to_contain_text("Hoàn thành người tuyết")
                page.get_by_role("button", name="Về sân nhà").click()
                expect(page.get_by_text("⬡ Độ bền 700/700")).to_be_visible()

                page.get_by_role("button", name="Rừng Santa", exact=True).click()
                page.get_by_role("button", name="Vào rừng").click()
                page.get_by_role("textbox", name="Nhập từ tiếng Anh").fill("zz-no-answer")
                page.get_by_role("button", name="Trả lời", exact=True).click()
                expect(page.get_by_text("Chưa đúng")).to_be_visible()
                expect(page.get_by_role("button", name="Lượt mới")).to_be_disabled()

                page.get_by_role("button", name="Kho đồ", exact=True).click()
                page.get_by_role("button", name="Hộp quà Quý", exact=False).first.click()
                page.get_by_role("button", name="Mở hộp quà").click()
                expect(page.get_by_role("dialog")).to_contain_text("12,5%")
                page.get_by_role("button", name="Đã nhận").click()

                page.get_by_role("button", name="Chợ Noel", exact=True).click()
                page.get_by_role("button", name="Rao bán", exact=True).click()
                page.get_by_label("Vật phẩm", exact=True).select_option("gloves")
                page.get_by_role("spinbutton", name="Tổng giá tin rao bằng tất").fill("12")
                page.get_by_role("button", name="Đăng tin", exact=True).click()
                expect(page.get_by_text("Bao tay ×1")).to_be_visible()
                page.get_by_role("button", name="Hủy tin").click()
                expect(page.get_by_text("Bao tay ×1")).to_have_count(0)

                page.get_by_role("button", name="Tấn công", exact=True).click()
                page.locator('main [data-action="attack"]').click()
                expect(page.get_by_role("dialog")).to_contain_text("Bị Chihuahua chặn")
                expect(page.get_by_role("dialog")).to_contain_text("2 giờ")
                page.get_by_role("button", name="Đã hiểu").click()
                page.get_by_role("button", name="Thử vai quản trị").click()
                expect(page.get_by_role("heading", name="Phước lành Thần Bụng Bự")).to_be_visible()
                page.get_by_role("button", name="Ban phước").first.click()
                expect(page.get_by_role("button", name="Gỡ phước")).to_have_count(2)

                narrow = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
                narrow.goto(origin)
                expect(narrow.get_by_role("heading", name="Sân nhà của tôi")).to_be_visible()
                assert narrow.evaluate("document.documentElement.scrollWidth <= innerWidth")
                assert narrow.locator(".yard .pet .sprite-art").first.evaluate(
                    "(element) => getComputedStyle(element).animationName"
                ) == "none"
                assert not errors, errors
                browser.close()
                print("PASS browser desktop, mobile, assembly, pets, loot, market, admin and raid")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
