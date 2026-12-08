// Практическая работа №17. Выполнил: Мякишев Максим Николаевич
import React from 'react';
import UserRegistrationForm from './UserRegistrationForm';
import UserRegistrationFormWithValidation from './UserRegistrationFormWithValidation';
import ContactFormUncontrolled from './ContactFormUncontrolled';

function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Практическая работа №17: React — работа с формами</h1>
        <p>Студент: Мякишев Максим Николаевич</p>
      </header>

      <main>
        <UserRegistrationForm />
        <UserRegistrationFormWithValidation />
        <ContactFormUncontrolled />
      </main>
    </div>
  );
}

export default App;
