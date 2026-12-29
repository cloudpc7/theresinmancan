// src/components/Avatar.jsx
import { useState } from 'react';
import { classNames } from '../utils/classNames.js';

const SIZE = { sm: 'avatar--sm', md: 'avatar--md', lg: 'avatar--lg' };
const DEFAULT_SIZE = 'md';
const MAX_INITIALS = 2;

const getInitials = (name = '') =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, MAX_INITIALS).map((w) => w[0].toUpperCase()).join('');

export default function Avatar({ name = '', src, alt, size = DEFAULT_SIZE, className }) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;

  return (
    <span className={classNames('avatar', SIZE[size], className)}>
      {showImage ? (
        <img src={src} alt={alt ?? name} onError={() => setFailed(true)} />
      ) : (
        <span role="img" aria-label={alt ?? name}>
          <span aria-hidden="true">{getInitials(name)}</span>
        </span>
      )}
    </span>
  );
}