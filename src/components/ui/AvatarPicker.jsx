import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { Avatar } from './Display.jsx';
import { Button } from './Button.jsx';

const MAX_SIZE = 256;

/** Downscales an image file to a small JPEG data URL (keeps LocalStorage small). */
function resizeImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Lütfen bir görsel dosyası seçin.'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('Görsel 8 MB’tan küçük olmalı.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Desteklenmeyen görsel.'));
      img.onload = () => {
        const scale = Math.min(1, MAX_SIZE / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function AvatarPicker({ name, value, onChange }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setError('');
      onChange(await resizeImage(file));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="avatar-upload">
      <Avatar name={name || '?'} src={value} size={64} />
      <div className="stack-sm">
        <div className="row">
          <Button variant="secondary" size="sm" icon={Camera} onClick={() => inputRef.current?.click()}>
            {value ? 'Fotoğrafı değiştir' : 'Fotoğraf yükle'}
          </Button>
          {value && <Button variant="ghost" size="sm" icon={Trash2} onClick={() => onChange(null)}>Kaldır</Button>}
        </div>
        <span className={error ? 'field__error' : 'field__hint'}>{error || 'JPG veya PNG. Otomatik boyutlandırılır.'}</span>
      </div>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
    </div>
  );
}
