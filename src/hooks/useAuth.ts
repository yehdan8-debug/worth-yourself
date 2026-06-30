import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useUserStore } from '../store/userStore';
import { getUserDoc, saveSnapshot, getRecentSnapshots } from '../services/firestore';
import { computeSnapshot, getTier } from '../engine/worthEngine';

export function useAuth() {
  const { setProfile, setSnapshots, setLoading } = useUserStore();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        const profile = await getUserDoc(user.uid);
        setProfile(profile);
        if (profile?.onboardingComplete) {
          const snapshots = await getRecentSnapshots(user.uid);
          setSnapshots(snapshots);
        }
      } else {
        setProfile(null);
        setSnapshots([]);
      }
      setLoading(false);
    });
    return unsub;
  }, []);
}
