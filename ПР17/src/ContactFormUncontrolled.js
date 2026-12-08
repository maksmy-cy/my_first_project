// Практическая работа №17, задание 3. Выполнил: Мякишев Максим Николаевич
// Форма обратной связи на неуправляемых компонентах: значения читаются из DOM через useRef.
import React, { useRef, useState } from 'react';

const fieldStyle = { display: 'block', width: '100%', padding: '8px', marginTop: '4px', boxSizing: 'border-box' };
const rowStyle = { marginBottom: '14px' };

function ContactFormUncontrolled() {
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const subjectRef = useRef(null);
  const messageRef = useRef(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    // Значения берутся из DOM в момент отправки
    const data = {
      name: nameRef.current.value.trim(),
      email: emailRef.current.value.trim(),
      subject: subjectRef.current.value,
      message: messageRef.current.value.trim()
    };

    if (!data.name || !data.email || !data.message) {
      setError('Заполните имя, email и сообщение');
      setResult(null);
      return;
    }

    setError('');
    setResult(data);
    console.log('Обратная связь:', data);

    // Очистка формы через DOM
    e.target.reset();
    nameRef.current.focus();
  };

  return (
    <div style={{ maxWidth: '480px', margin: '20px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Форма обратной связи (неуправляемая)</h2>
      <form onSubmit={handleSubmit}>
        <div style={rowStyle}>
          <label>Имя
            <input type="text" ref={nameRef} defaultValue="" style={fieldStyle} />
          </label>
        </div>

        <div style={rowStyle}>
          <label>Email
            <input type="email" ref={emailRef} defaultValue="" style={fieldStyle} />
          </label>
        </div>

        <div style={rowStyle}>
          <label>Тема
            <select ref={subjectRef} defaultValue="question" style={fieldStyle}>
              <option value="question">Вопрос</option>
              <option value="suggestion">Предложение</option>
              <option value="complaint">Жалоба</option>
            </select>
          </label>
        </div>

        <div style={rowStyle}>
          <label>Сообщение
            <textarea ref={messageRef} rows="5" defaultValue="" style={fieldStyle} />
          </label>
        </div>

        {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

        <button type="submit" style={{ padding: '10px 20px' }}>Отправить</button>
      </form>

      {result && (
        <div style={{ marginTop: '20px', padding: '10px', background: '#e6ffed' }}>
          <h4>Сообщение отправлено:</h4>
          <div>Имя: {result.name}</div>
          <div>Email: {result.email}</div>
          <div>Тема: {result.subject}</div>
          <div>Сообщение: {result.message}</div>
        </div>
      )}
    </div>
  );
}

export default ContactFormUncontrolled;
