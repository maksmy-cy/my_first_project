// Практическая работа №17, задание 1. Выполнил: Мякишев Максим Николаевич
// Форма регистрации на управляемых компонентах (значения полей хранятся в state React).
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

function UserRegistrationForm() {
  const [formData, setFormData] = useState(initialState);
  const [submitted, setSubmitted] = useState(null);

  // Один обработчик на все поля: имя поля берётся из атрибута name
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault(); // отмена перезагрузки страницы
    setSubmitted(formData);
    console.log('Данные формы:', formData);
  };

  const ages = Array.from({ length: 63 }, (_, i) => i + 18); // 18–80

  return (
    <div style={{ maxWidth: '480px', margin: '20px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Регистрация пользователя</h2>
      <form onSubmit={handleSubmit}>
        <div style={rowStyle}>
          <label>Имя
            <input type="text" name="name" value={formData.name} onChange={handleChange} style={fieldStyle} />
          </label>
        </div>

        <div style={rowStyle}>
          <label>Email
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={fieldStyle} />
          </label>
        </div>

        <div style={rowStyle}>
          <label>Пароль
            <input type="password" name="password" value={formData.password} onChange={handleChange} style={fieldStyle} />
          </label>
        </div>

        <div style={rowStyle}>
          <label>Подтверждение пароля
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} style={fieldStyle} />
          </label>
        </div>

        <div style={rowStyle}>
          <div>Пол</div>
          <label>
            <input type="radio" name="gender" value="male" checked={formData.gender === 'male'} onChange={handleChange} /> Мужской
          </label>{' '}
          <label>
            <input type="radio" name="gender" value="female" checked={formData.gender === 'female'} onChange={handleChange} /> Женский
          </label>
        </div>

        <div style={rowStyle}>
          <label>
            <input type="checkbox" name="subscribe" checked={formData.subscribe} onChange={handleChange} /> Подписка на рассылку
          </label>
        </div>

        <div style={rowStyle}>
          <label>Возраст
            <select name="age" value={formData.age} onChange={handleChange} style={fieldStyle}>
              <option value="">Выберите возраст</option>
              {ages.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
        </div>

        <div style={rowStyle}>
          <label>О себе
            <textarea name="about" rows="4" value={formData.about} onChange={handleChange} style={fieldStyle} />
          </label>
        </div>

        <button type="submit" style={{ padding: '10px 20px' }}>Зарегистрироваться</button>
      </form>

      {submitted && (
        <div style={{ marginTop: '20px', padding: '10px', background: '#f0f0f0' }}>
          <h4>Отправленные данные:</h4>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify({ ...submitted, password: '***', confirmPassword: '***' }, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

export default UserRegistrationForm;
