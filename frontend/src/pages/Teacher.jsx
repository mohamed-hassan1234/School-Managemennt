import React, { useEffect, useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Required for accessibility
Modal.setAppElement("#root");

const Teacher = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    studentName: "",
    studentId: "",
    subjectName: "",
    marks: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch teachers
  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3002");
      setTeachers(res.data);
    } catch (err) {
      console.error("Error fetching teachers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // Delete with confirm alert
  const handleDelete = (id) => {
    confirmAlert({
      title: "Confirm Deletion",
      message: "Are you sure you want to delete this record?",
      buttons: [
        {
          label: "Yes",
          onClick: async () => {
            try {
              await axios.delete(`/teacher/${id}`);
              fetchTeachers();
            } catch (err) {
              console.error("Delete error:", err);
            }
          },
        },
        {
          label: "No",
        },
      ],
    });
  };

  // Edit - open modal with data
  const handleEdit = (teacher) => {
    setEditId(teacher._id);
    setFormData({
      studentName: teacher.studentName,
      studentId: teacher.studentId,
      subjectName: teacher.subjectName,
      marks: teacher.marks,
    });
    setIsModalOpen(true);
  };

  // Update record
  const handleUpdate = async () => {
    try {
      await axios.put(`/teacher/${editId}`, formData);
      setEditId(null);
      setFormData({ studentName: "", studentId: "", subjectName: "", marks: "" });
      setIsModalOpen(false);
      fetchTeachers();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  // Filtered list
  const filteredTeachers = teachers.filter(
    (t) =>
      t.studentName.toLowerCase().includes(search.toLowerCase()) ||
      t.studentId.includes(search)
  );

  if (loading) {
    return <div className="text-center mt-10 text-lg font-semibold">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6 text-center text-blue-700">
        Teacher Exam Records
      </h1>

      {/* Search input */}
      <div className="mb-4 flex justify-center">
        <input
          type="text"
          placeholder="Search by ID or Name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-1/2"
        />
      </div>

      {/* Teacher table */}
      <div className="overflow-x-auto shadow-lg rounded-lg bg-white">
        <table className="w-full table-auto border-collapse">
          <thead className="bg-blue-500 text-white">
            <tr>
              <th className="p-3 text-left">Student Name</th>
              <th className="p-3 text-left">Student ID</th>
              <th className="p-3 text-left">Subject Name</th>
              <th className="p-3 text-left">Marks</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTeachers.map((teacher) => (
              <tr key={teacher._id} className="border-b hover:bg-gray-100">
                <td className="p-3">{teacher.studentName}</td>
                <td className="p-3">{teacher.studentId}</td>
                <td className="p-3">{teacher.subjectName}</td>
                <td className="p-3 font-semibold">{teacher.marks}</td>
                <td className="p-3">
                  {new Date(teacher.timestamp).toLocaleString()}
                </td>
                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => handleEdit(teacher)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(teacher._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredTeachers.length === 0 && (
              <tr>
                <td colSpan="6" className="p-3 text-center text-gray-500">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for Update */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        contentLabel="Edit Record"
        className="bg-white p-6 rounded-lg shadow-lg max-w-lg mx-auto mt-20"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"
      >
        <h3 className="font-bold text-blue-600 mb-4">Edit Record</h3>
        <input
          type="text"
          placeholder="Student Name"
          value={formData.studentName}
          onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
          className="border p-2 w-full rounded mb-2"
        />
        <input
          type="text"
          placeholder="Student ID"
          value={formData.studentId}
          onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          className="border p-2 w-full rounded mb-2"
        />
        <input
          type="text"
          placeholder="Subject Name"
          value={formData.subjectName}
          onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
          className="border p-2 w-full rounded mb-2"
        />
        <input
          type="text"
          placeholder="Marks"
          value={formData.marks}
          onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
          className="border p-2 w-full rounded mb-4"
        />
        <div className="flex gap-3">
          <button
            onClick={handleUpdate}
            className="bg-green-500 text-white px-4 py-2 rounded shadow hover:bg-green-600"
          >
            Update
          </button>
          <button
            onClick={() => setIsModalOpen(false)}
            className="bg-gray-500 text-white px-4 py-2 rounded shadow hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Teacher;
