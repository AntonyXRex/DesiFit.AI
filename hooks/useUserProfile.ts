import { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';

export const useUserProfile = () => {
  const [userProfile, setProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  useEffect(() => {
    // We no longer check localStorage. The app will start fresh every time.
    // This will cause the PersonalizationModal to show on the first load of any session.
    setIsProfileLoading(false);
  }, []);

  const setUserProfile = useCallback((profile: UserProfile) => {
    // The profile is now only stored in memory for the current session.
    // It will not be persisted across page reloads.
    setProfile(profile);
  }, []);

  return { userProfile, setUserProfile, isProfileLoading };
};
