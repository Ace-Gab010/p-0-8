"use client";

import React, { useEffect, useState } from "react";
import { getToken, logoutUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";

import { api } from "@/lib/api";

interface Position {
  positions_id: number;
  positions_code: string;
  positions_name: string;
  id: number;
  created_at: string;
}

export default function DashboardHome() {
  const router = useRouter();
  const [positions, setPositions] = useState<Position[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // form state for create / edit
  const [newPositionCode, setNewPositionCode] = useState("");
  const [newPositionName, setNewPositionName] = useState("");
  const [editingPositionId, setEditingPositionId] = useState<number | null>(null);

  const buttonClass =
    "px-4 py-2 bg-white text-blue-900 rounded-xl font-bold shadow hover:scale-105 transition-transform duration-300";

  // ensure user is authenticated
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/login");
    }
    fetchPositions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  //method to fetch the data form the backend [Get] */
  async function fetchPositions() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPositions();
      setPositions(data);
    } catch (e: any) {
      if (e.message === 'Authentication required') {
        logoutUser();
        router.push("/login");
        return;
      }
      setError(e.message || "Failed to fetch positions");
    } finally {
      setLoading(false);
    }
  }

  /* This handle the creation of date (postion) using the POST method AND DATA MODIFICATION using the PUT method */
  async function handleCreateOrUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
  
    const payload = { position_code: newPositionCode, position_name: newPositionName };

    try {
      if (editingPositionId) {
        // update
        await api.updatePosition(editingPositionId, payload);
      } else {
        // create
        await api.createPosition(payload);
      }

      // success - refresh list
      setNewPositionCode('');
      setNewPositionName('');
      setEditingPositionId(null);
      await fetchPositions();
    } catch (e: any) {
      if (e.message === 'Authentication required') {
        logoutUser();
        router.push("/login");
        return;
      }
      setError(e.message || 'Save failed');
    }
  }

  function startEdit(position: Position) {
    setEditingPositionId(position.positions_id || null);
    setNewPositionCode(position.positions_code || '');
    setNewPositionName(position.positions_name || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!confirm('Delete this position?')) return;
    setError(null);

    try {
      await api.deletePosition(id);
      await fetchPositions();
    } catch (e: any) {
      if (e.message === 'Authentication required') {
        logoutUser();
        router.push("/login");
        return;
      }
      setError(e.message || "Delete failed");
    }
  }

  function handleCancelEdit() {
    setEditingPositionId(null);
    setNewPositionCode('');
    setNewPositionName('');
  }

  function handleLogout() {
    logoutUser();
    router.push("/login");
  }

  return (
    <div className="relative flex flex-col min-h-screen font-sans text-white overflow-hidden">
      
      {/* Fixed Header with Navigation Buttons */}
      <header className="fixed top-0 left-0 w-full flex justify-center gap-4 p-4 z-30 bg-white/10 backdrop-blur-md">
        <Link href="/"><button className={buttonClass}>Home</button></Link>
        <Link href="/about"><button className={buttonClass}>About</button></Link>
        <Link href="/certificates"><button className={buttonClass}>Certificates</button></Link>
        <Link href="/contact"><button className={buttonClass}>Contact</button></Link>
        <Link href="/education"><button className={buttonClass}>Education</button></Link>
        <Link href="/hobbies"><button className={buttonClass}>Hobbies</button></Link>
        <Link href="/sports"><button className={buttonClass}>Sports</button></Link>
        <Link href="/dashboard"><button className={buttonClass}>Dashboard</button></Link>
        <button 
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded-xl font-bold shadow hover:scale-105 transition-transform duration-300"
        >
          Logout
        </button>
      </header>

      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#3C5B7C] to-blue-900 animate-gradient bg-[length:400%_400%] z-0"></div>

      {/* Floating Blobs */}
      <motion.div
        className="absolute rounded-full bg-white/10 w-40 h-40 top-10 left-10 z-0"
        animate={{ y: [0, 20, 0], x: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, repeatType: "mirror" }}
      />
      <motion.div
        className="absolute rounded-full bg-blue-500/20 w-48 h-48 bottom-20 right-20 z-0"
        animate={{ y: [0, -20, 0], x: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, repeatType: "mirror" }}
      />
      
      {/* Floating Sparkles */}
      <motion.div
        className="absolute w-2 h-2 rounded-full bg-white/30 top-20 left-1/4 z-0"
        animate={{ x: [0, 30, 0], y: [0, 30, 0] }}
        transition={{ duration: 6, repeat: Infinity, repeatType: "mirror" }}
      />
      <motion.div
        className="absolute w-2 h-2 rounded-full bg-white/30 top-1/2 right-1/3 z-0"
        animate={{ x: [0, -25, 0], y: [0, 20, 0] }}
        transition={{ duration: 7, repeat: Infinity, repeatType: "mirror" }}
      />

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center mt-24 p-8 z-10">
        <motion.h1
          className="text-5xl font-bold mb-8 tracking-wide z-10"
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          POSITIONS DASHBOARD
        </motion.h1>

        {/* Create/Edit Form */}
        <motion.div
          className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-xl max-w-4xl w-full mb-8 z-10"
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-4 text-center">
            {editingPositionId ? 'EDIT POSITION' : 'CREATE NEW POSITION'}
          </h2>
          
          <form onSubmit={handleCreateOrUpdate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Position Code"
              value={newPositionCode}
              onChange={(e) => setNewPositionCode(e.target.value)}
              className="bg-white/20 border-white/30 placeholder-white/60 !text-white"
              required
            />
            <Input
              placeholder="Position Name"
              value={newPositionName}
              onChange={(e) => setNewPositionName(e.target.value)}
              className="bg-white/20 border-white/30 placeholder-white/60 !text-white"
              required
            />
            <div className="flex gap-2">
              <Button 
                type="submit" 
                className="bg-white text-blue-900 hover:bg-gray-100 font-bold shadow-lg hover:scale-105 transition-transform duration-300"
              >
                {editingPositionId ? 'Update' : 'Create'}
              </Button>
              {editingPositionId && (
                <Button 
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  className="border-white/50 text-white hover:bg-white/20"
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
          
          {error && <p className="text-red-300 mt-4 text-center">{error}</p>}
        </motion.div>

        {/* Positions List */}
        <motion.div
          className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-xl max-w-6xl w-full z-10"
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              POSITIONS LIST {loading && '(LOADING...)'}
            </h2>
            <Button 
              variant="outline"
              onClick={() => fetchPositions()}
              className="border-white/50 text-white hover:bg-white/20"
            >
              Refresh
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead className="bg-white/20">
                <tr>
                  <th className="px-4 py-3 text-left text-white font-bold">ID</th>
                  <th className="px-4 py-3 text-left text-white font-bold">Code</th>
                  <th className="px-4 py-3 text-left text-white font-bold">Name</th>
                  <th className="px-4 py-3 text-left text-white font-bold">Created At</th>
                  <th className="px-4 py-3 text-left text-white font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {positions.length === 0 && !loading && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-white/70">
                      No positions found
                    </td>
                  </tr>
                )}

                {positions.map((position, index) => (
                  <motion.tr 
                    key={position.positions_id || `position-${index}`} 
                    className="border-t border-white/20 hover:bg-white/5 transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <td className="px-4 py-3 text-white">{position.positions_id}</td>
                    <td className="px-4 py-3 text-white font-mono">{position.positions_code}</td>
                    <td className="px-4 py-3 text-white">{position.positions_name}</td>
                    <td className="px-4 py-3 text-white/70 text-sm">
                      {new Date(position.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => startEdit(position)}
                          className="border-white/50 text-black hover:bg-white/20 text-xs"
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDelete(position.positions_id)}
                          className="bg-red-500/80 hover:bg-red-600/80 text-xs"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>

      {/* Overlay */}
      <div className="absolute inset-0 bg-white/5 opacity-10 pointer-events-none z-0"></div>
    </div>
  );
}