# Enchanted Lenormand

Trang bốc bài Petit Lenormand bằng tiếng Việt, với bộ bài 36 lá minh họa riêng.

- Trải 3 lá, 5 lá (hàng ngang hoặc chữ thập), 9 lá và Grand Tableau
- Trả lời theo câu hỏi, 630 cặp lá có lời riêng
- Thư viện 36 lá, phần kiến thức, nhật ký lưu trên máy người dùng

Phần "Luận sâu theo câu hỏi" chỉ chạy khi mở trang trong claude.ai. Trên GitHub Pages phần này tự ẩn, mọi thứ khác vẫn hoạt động.

## Chạy

Trang tĩnh, không cần cài đặt: `python3 -m http.server -d docs`.

Trang đang chạy: https://viviphan2901.github.io/enchanted-lenormand/

Trang được dựng từ nhánh `gh-pages`, là bản sao của `docs/`. Sau khi sửa `docs/` và commit lên `main`, cập nhật trang bằng:

```
git push origin $(git subtree split --prefix=docs main):gh-pages
```

## Thư mục

- `docs/`: trang web
- `art/k/`: mã vẽ bộ bài hiện tại
- `art/test-*.js`, `art/flow.js`, `art/fx.js`, `art/five.js`: kiểm tra

Nguồn tham khảo có trong mục Kiến thức của trang.
