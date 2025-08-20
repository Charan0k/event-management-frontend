// src/api/studentApi.js
import { mockStudentDatabase } from '../utils/studentData';

export const findStudent = async ({ studentClass, section, rollNumber }) => {
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const student = mockStudentDatabase.find(s => 
        s.class === studentClass && 
        s.section === section && 
        s.rollNumber === rollNumber
    );

    if (student) {
        // In a real app, you might also check if this student has already registered
        return { success: true, name: student.name };
    } else {
        return { success: false, message: 'Student not found with the provided details.' };
    }
};