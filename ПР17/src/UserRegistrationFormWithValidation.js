// Практическая работа №17, задание 2. Выполнил: Мякишев Максим Николаевич
// Форма регистрации с валидацией всех полей.
import React, { useState } from 'react';

const initialState = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  gender: '',
  subscribe: false,
  age: '',
  about: ''
};

const fieldStyle = { display: 'block', width: '100%', padding: '8px', marginTop: '4px', boxSizing: 'border-box' };
const rowStyle = { marginBottom: '14px' };
const errorStyle = { color: 'red', fontSize: '13px', marginTop: '4px' };

// Чистая функция валидации: возвращает объект { поле: 'текст ошибки' }
function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Введите имя';
  }

  if (!values.email.trim()) {
    errors.email = 'Введите email';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Некорректный формат email';
  }

  if (!values.password) {
    errors.password = 'Введите пароль';
  } else if (values.password.length < 8) {
    errors.password = 'Пароль должен содержать минимум 8 символов';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Подтвердите пароль';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Пароли не совпадают';
  }

  if (!values.gender) {
    errors.gender = 'Выберите пол';
  }

  if (!values.age) {
    errors.age = 'Выберите возраст';
  }

  if (!values.about.trim()) {
    errors.about = 'Расскажите о себе';
  }

  return errors;
}

function UserRegistrationFormWithValidation() {
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const next = { ...formData, [name]: type === 'checkbox' ? checked : value };
    setFormData(next);
    setSuccess(false);
    // Повторно проверяем поля, которые пользователь уже "трогал"
    if (touched[name] || Object.keys(errors).length > 0) {
      setErrors(validate(next));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setErrors(validate(formData));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate(formData);
    setErrors(validationErrors);
    // При отправке считаем все поля "тронутыми"
    setTouched(Object.keys(initialState).reduce((acc, key) => ({ ...acc, [key]: true }), {}));

    if (Object.keys(validationErrors).length === 0) {
      console.log('Форма валидна, данные:', formData);
      setSuccess(true);
      setFormData(initialState);
      setTouched({});
      setErrors({});
    }
  };

  const showError = (name) => touched[name] && errors[name] ? <div style={errorStyle}>{errors[name]}</div> : null;
  const borderFor = (name) => ({ ...fieldStyle, border: touched[name] && errors[name] ? '1px solid red' : '1px solid #999' });

  const ages = Array.from({ length: 63 }, (_, i) => i + 18);

  return (
    <div style={{ maxWidth: '480px', margin: '20px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Регистрация с валидацией</h2>
      {success && (
        <div style={{ padding: '10px', marginBottom: '14px', background: '#e6ffed', color: '#046c2b' }}>
          Регистрация прошла успешно!
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div style={rowStyle}>
          <label>Имя
            <input type="text" name="name" value={formData.name} onChange={handleChange} onBlur={handleBlur} style={borderFor('name')} />
          </label>
          {showError('name')}
        </div>

        <div style={rowStyle}>
          <label>Email
            <input type="email" name="email" value={formData.email} onChange={handleChange} onBlur={handleBlur} style={borderFor('email')} />
          </label>
          {showError('email')}
        </div>

        <div style={rowStyle}>
          <label>Пароль
            <input type="password" name="password" value={formData.password} onChange={handleChange} onBlur={handleBlur} style={borderFor('password')} />
          </label>
          {showError('password')}
        </div>

        <div style={rowStyle}>
          <label>Подтверждение пароля
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} onBlur={handleBlur} style={borderFor('confirmPassword')} />
          </label>
          {showError('confirmPassword')}
        </div>

        <div style={rowStyle}>
          <div>Пол</div>
          <label>
            <input type="radio" name="gender" value="male" checked={formData.gender === 'male'} onChange={handleChange} onBlur={handleBlur} /> Мужской
          </label>{' '}
          <label>
            <input type="radio" name="gender" value="female" checked={formData.gender === 'female'} onChange={handleChange} onBlur={handleBlur} /> Женский
          </label>
          {showError('gender')}
        </div>

        <div style={rowStyle}>
          <label>
            <input type="checkbox" name="subscribe" checked={formData.subscribe} onChange={handleChange} /> Подписка на рассылку
          </label>
        </div>

        <div style={rowStyle}>
          <label>Возраст
            <select name="age" value={formData.age} onChange={handleChange} onBlur={handleBlur} style={borderFor('age')}>
              <option value="">Выберите возраст</option>
              {ages.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          {showError('age')}
        </div>

        <div style={rowStyle}>
          <label>О себе
            <textarea name="about" rows="4" value={formData.about} onChange={handleChange} onBlur={handleBlur} style={borderFor('about')} />
          </label>
          {showError('about')}
        </div>

        <button type="submit" style={{ padding: '10px 20px' }}>Зарегистрироваться</button>
      </form>
    </div>
  );
}

export default UserRegistrationFormWithValidation;
