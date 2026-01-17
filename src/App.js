import React from 'react';
import './App.css';
import FormDataList from './components/FormDataList';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>20Fifty Admin</h1>
        <p>Form Data Management</p>
      </header>
      <main className="App-main">
        <FormDataList />
      </main>
    </div>
  );
}

export default App;
