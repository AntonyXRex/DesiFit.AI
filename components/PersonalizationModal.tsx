import React, { useState, FormEvent } from 'react';
import { UserProfile } from '../types';
import Button from './common/Button';
import Card from './common/Card';

interface PersonalizationModalProps {
  onSave: (profile: UserProfile) => void;
}

const PersonalizationModal: React.FC<PersonalizationModalProps> = ({ onSave }) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: '',
    gender: '',
    vibe: 'Casual',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (profile.name && profile.age && profile.gender) {
      onSave(profile);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
      <Card className="w-full max-w-md p-8 !border-pink-300">
        <h2 className="text-2xl font-bold text-center text-gray-800">Welcome to DesiFit.AI!</h2>
        <p className="text-center text-gray-500 mt-2">Let's get to know you to personalize your style ✨</p>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              name="name"
              id="name"
              value={profile.name}
              onChange={handleChange}
              className="mt-1 block w-full bg-gray-100 border-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
              required
            />
          </div>
           <div>
            <label htmlFor="age" className="block text-sm font-medium text-gray-700">Age</label>
            <input
              type="number"
              name="age"
              id="age"
              value={profile.age}
              onChange={handleChange}
              className="mt-1 block w-full bg-gray-100 border-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
              required
            />
          </div>
           <div>
            <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gender</label>
             <select
              name="gender"
              id="gender"
              value={profile.gender}
              onChange={handleChange}
              className="mt-1 block w-full bg-gray-100 border-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
              required
            >
              <option value="">Select...</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
           <div>
            <label htmlFor="vibe" className="block text-sm font-medium text-gray-700">My usual vibe is...</label>
             <select
              name="vibe"
              id="vibe"
              value={profile.vibe}
              onChange={handleChange}
              className="mt-1 block w-full bg-gray-100 border-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
              required
            >
              <option>Casual</option>
              <option>Edgy</option>
              <option>Minimalist</option>
              <option>Bohemian</option>
              <option>Formal</option>
            </select>
          </div>
          <Button type="submit" className="mt-4 w-full">
            Let's Go!
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default PersonalizationModal;