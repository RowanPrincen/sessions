"""Controleer avatarselectie en opslag wanneer IndexedDB geen Blob accepteert."""
from smoke import c, el, errors, menu, reload, t

c.set_offline(True)
reload()
for width in (320, 390, 844):
    t.set_viewport_size({"width":width, "height":640})
    menu(4)
    boxes = el('.avatars button').evaluate_all("bs=>bs.map(b=>b.getBoundingClientRect())")
    assert len(boxes) == 8
    assert len({b['top'] for b in boxes}) == 2
    assert all(0 <= b['left'] < b['right'] <= width and b['width'] >= 44 for b in boxes)
el('.avatars button').nth(1).click()
el('.avatars button:nth-child(2)[aria-pressed=true]').wait_for()
reload()
menu(4)
el('.avatars button:nth-child(2)[aria-pressed=true]').wait_for()
t.evaluate("""() => {
    const put = IDBObjectStore.prototype.put;
    window.rejections = 0;
    IDBObjectStore.prototype.put = function(value, key) {
        if (value.avatar instanceof Blob) {
            window.rejections++;
            throw new DOMException('Simulated', 'DataCloneError');
        }
        return put.call(this, value, key);
    };
}""")
el('#avatar').set_input_files('sessions/192.png')
el('.portrait img').wait_for()
assert t.evaluate("window.rejections") == 1
reload()
menu(4)
assert el('.portrait img').evaluate('async img=>{await img.decode();return img.naturalWidth}') > 0
assert not errors
print('PASS avatarselectie, indeling en offline fotoherstel na DataCloneError')
