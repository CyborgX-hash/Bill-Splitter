import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  deleteDoc,
  doc,
  serverTimestamp,
  getDocs,
} from "firebase/firestore";
import GroupCard from "../components/GroupCard";
import "./Dashboard.css";

function Dashboard() {
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [membersRaw, setMembersRaw] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(auth.currentUser); 

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "groups"),
      where("ownerId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    getDocs(q, { source: "cache" })
      .then((snapshot) => {
        if (!snapshot.empty) {
          const arr = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
          setGroups(arr);
          setLoading(false);
        }
      })
      .catch(() => {
      });

    const unsub = onSnapshot(q, (snapshot) => {
      const arr = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setGroups(arr);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName) return alert("Group name is required");

    const members = membersRaw
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    if (members.length === 0) return alert("Please add at least one member");

    const newGroup = {
      name: groupName,
      members,
      expenses: [],
      ownerId: user.uid,
      createdAt: serverTimestamp(),
    };

    setGroups((prev) => [{ id: "temp-" + Date.now(), ...newGroup }, ...prev]);

    try {
      await addDoc(collection(db, "groups"), newGroup);
    } catch (error) {
      console.error("Error creating group:", error);
    }

    setGroupName("");
    setMembersRaw("");
  };

  const handleDeleteGroup = async (id) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));

    try {
      await deleteDoc(doc(db, "groups", id));
    } catch (error) {
      console.error("Error deleting group:", error);
    }
  };

  const SkeletonLoader = () => (
    <div className="groups-grid">
      {[...Array(1)].map((_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-title"></div>
          <div className="skeleton-members"></div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="dashboard-page">
      <div className="dashboard-left">
        <div className="groups-section">
          <h2>Your Groups</h2>
          {loading ? (
            <SkeletonLoader />
          ) : groups.length === 0 ? (
            <p className="muted">No groups yet. Create one!</p>
          ) : (
            <div className="groups-grid">
              {groups.map((g) => (
                <GroupCard key={g.id} group={g} onDelete={handleDeleteGroup} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-right">
        <div className="card create-group-card">
          <h3>Create Group</h3>
          <form onSubmit={handleCreateGroup} className="form">
            <label>
              Group Name
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Goa Trip"
                required
              />
            </label>
            <label>
              Members (comma separated)
              <input
                type="text"
                value={membersRaw}
                onChange={(e) => setMembersRaw(e.target.value)}
                placeholder="Alice, Bob, Charlie"
                required
              />
            </label>
            <button className="btn">Create Group</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
