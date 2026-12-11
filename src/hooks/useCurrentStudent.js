import { useAuth } from '../context/AuthContext.jsx';
import { useQuery } from './useQuery.js';
import { getStudentByUserId } from '../services/studentService.js';

/** The student record linked to the signed-in student user. */
export function useCurrentStudent() {
  const { user } = useAuth();
  return useQuery(() => getStudentByUserId(user.id), [user.id]);
}
