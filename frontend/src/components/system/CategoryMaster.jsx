import React, { useState } from "react";
import { useToast } from "../../context/ToastContext";

/**
 * Category & Subcategory Master view for managing classification taxonomies.
 */
export function CategoryMaster({
  categories = [],
  setCategories,
  backendConnected,
  fetchCategories,
  addLog,
  t
}) {
  const { showToast } = useToast();
  const [newCatName, setNewCatName] = useState("");
  const [newSubName, setNewSubName] = useState({});
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [editingSubId, setEditingSubId] = useState(null);
  const [editingSubName, setEditingSubName] = useState("");
  const [pendingDeleteCatId, setPendingDeleteCatId] = useState(null);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    if (!backendConnected) {
      const newCat = {
        id: Date.now(),
        name: trimmed,
        subCategories: []
      };
      setCategories([...categories, newCat]);
      showToast(`Created category: ${trimmed} (Mock Mode)`, "success");
      addLog("success", `Created category classification: ${trimmed} (Mock Mode)`);
      setNewCatName("");
      return;
    }

    try {
      const params = new URLSearchParams();
      params.append("name", trimmed);
      const res = await fetch("http://localhost:8080/api/categories", {
        method: "POST",
        body: params
      });
      if (!res.ok) throw new Error("Server returned " + res.status);
      showToast(`Created category: ${trimmed}`, "success");
      addLog("success", `Created category classification: ${trimmed}`);
      setNewCatName("");
      fetchCategories();
    } catch (err) {
      showToast(`Failed to create category: ${err.message}`, "error");
      addLog("error", `Failed to create category: ${err.message}`);
    }
  };

  const handleUpdateCategory = async (id) => {
    const trimmed = editingCatName.trim();
    if (!trimmed) return;

    if (!backendConnected) {
      setCategories(categories.map(c => c.id === id ? { ...c, name: trimmed } : c));
      showToast(`Renamed category to: ${trimmed} (Mock Mode)`, "success");
      addLog("success", `Renamed category ID ${id} to: ${trimmed} (Mock Mode)`);
      setEditingCatId(null);
      setEditingCatName("");
      return;
    }

    try {
      const params = new URLSearchParams();
      params.append("name", trimmed);
      const res = await fetch(`http://localhost:8080/api/categories/${id}`, {
        method: "PUT",
        body: params
      });
      if (!res.ok) throw new Error("Server returned " + res.status);
      showToast(`Renamed category to: ${trimmed}`, "success");
      addLog("success", `Renamed category ID ${id} to: ${trimmed}`);
      setEditingCatId(null);
      setEditingCatName("");
      fetchCategories();
    } catch (err) {
      showToast(`Failed to update category: ${err.message}`, "error");
      addLog("error", `Failed to update category: ${err.message}`);
    }
  };

  const handleDeleteCategory = async (id) => {
    setPendingDeleteCatId(null);

    if (!backendConnected) {
      setCategories(categories.filter(c => c.id !== id));
      showToast("Category deleted (Mock Mode)", "warning");
      addLog("warning", `Deleted category ID: ${id} (Mock Mode)`);
      return;
    }

    try {
      const res = await fetch(`http://localhost:8080/api/categories/${id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Server returned " + res.status);
      showToast("Category deleted successfully", "warning");
      addLog("warning", `Deleted category ID: ${id}`);
      fetchCategories();
    } catch (err) {
      showToast(`Failed to delete category: ${err.message}`, "error");
      addLog("error", `Failed to delete category: ${err.message}`);
    }
  };

  const handleCreateSubCategory = async (catId) => {
    const subName = (newSubName[catId] || "").trim();
    if (!subName) return;

    if (!backendConnected) {
      setCategories(categories.map(c => {
        if (c.id === catId) {
          return {
            ...c,
            subCategories: [...(c.subCategories || []), { id: Date.now(), name: subName }]
          };
        }
        return c;
      }));
      showToast(`Created subcategory: ${subName} (Mock Mode)`, "success");
      addLog("success", `Created subcategory: ${subName} under category ID ${catId} (Mock Mode)`);
      setNewSubName({ ...newSubName, [catId]: "" });
      return;
    }

    try {
      const params = new URLSearchParams();
      params.append("name", subName);
      const res = await fetch(`http://localhost:8080/api/categories/${catId}/subcategories`, {
        method: "POST",
        body: params
      });
      if (!res.ok) throw new Error("Server returned " + res.status);
      showToast(`Created subcategory: ${subName}`, "success");
      addLog("success", `Created subcategory: ${subName} under category ID ${catId}`);
      setNewSubName({ ...newSubName, [catId]: "" });
      fetchCategories();
    } catch (err) {
      showToast(`Failed to create subcategory: ${err.message}`, "error");
      addLog("error", `Failed to create subcategory: ${err.message}`);
    }
  };

  const handleUpdateSubCategory = async (subId) => {
    const trimmed = editingSubName.trim();
    if (!trimmed) return;

    if (!backendConnected) {
      setCategories(categories.map(c => ({
        ...c,
        subCategories: (c.subCategories || []).map(s => s.id === subId ? { ...s, name: trimmed } : s)
      })));
      showToast(`Renamed subcategory to: ${trimmed} (Mock Mode)`, "success");
      addLog("success", `Renamed subcategory ID ${subId} to: ${trimmed} (Mock Mode)`);
      setEditingSubId(null);
      setEditingSubName("");
      return;
    }

    try {
      const params = new URLSearchParams();
      params.append("name", trimmed);
      const res = await fetch(`http://localhost:8080/api/categories/subcategories/${subId}`, {
        method: "PUT",
        body: params
      });
      if (!res.ok) throw new Error("Server returned " + res.status);
      showToast(`Renamed subcategory to: ${trimmed}`, "success");
      addLog("success", `Renamed subcategory ID ${subId} to: ${trimmed}`);
      setEditingSubId(null);
      setEditingSubName("");
      fetchCategories();
    } catch (err) {
      showToast(`Failed to update subcategory: ${err.message}`, "error");
      addLog("error", `Failed to update subcategory: ${err.message}`);
    }
  };

  const handleDeleteSubCategory = async (subId) => {
    if (!backendConnected) {
      setCategories(categories.map(c => ({
        ...c,
        subCategories: (c.subCategories || []).filter(s => s.id !== subId)
      })));
      showToast("Deleted subcategory (Mock Mode)", "warning");
      addLog("warning", `Deleted subcategory ID: ${subId} (Mock Mode)`);
      return;
    }

    try {
      const res = await fetch(`http://localhost:8080/api/categories/subcategories/${subId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Server returned " + res.status);
      showToast("Deleted subcategory successfully", "warning");
      addLog("warning", `Deleted subcategory ID: ${subId}`);
      fetchCategories();
    } catch (err) {
      showToast(`Failed to delete subcategory: ${err.message}`, "error");
      addLog("error", `Failed to delete subcategory: ${err.message}`);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-fadeIn">
      {/* Create Category Panel */}
      <div className="bg-slate-900/30 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between min-h-[220px]">
        <div>
          <h3 className="font-bold text-slate-100 flex items-center space-x-2">
            <i className="fa-solid fa-plus text-indigo-400"></i>
            <span>{t("createNewCat")}</span>
          </h3>
          <p className="text-slate-400 text-xs mt-1">Classification tags are stored in relational index logs.</p>
          <form onSubmit={handleCreateCategory} className="mt-4 space-y-3">
            <input
              type="text"
              placeholder={t("catNamePlaceholder")}
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 text-slate-350"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-550 rounded-xl transition-all shadow-md shadow-indigo-650/15 cursor-pointer font-bold text-xs text-white flex items-center justify-center space-x-2"
            >
              <i className="fa-solid fa-folder-plus text-xs"></i>
              <span>{t("btnCreate")}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Categories List registry */}
      <div className="md:col-span-2 space-y-4">
        <h3 className="font-bold text-slate-400 uppercase tracking-wider text-xs flex items-center space-x-2">
          <i className="fa-solid fa-folder-closed text-indigo-400"></i>
          <span>{t("categoryRegistry")}</span>
          <span className="text-[10px] text-slate-500 font-normal ml-auto">
            {categories.length} categories
          </span>
        </h3>

        {categories.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
            {categories.map(cat => (
              <div key={cat.id} className="bg-slate-900/30 border border-slate-800/80 p-4 rounded-2xl space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                  {editingCatId === cat.id ? (
                    <div className="flex items-center space-x-2 flex-1 mr-2">
                      <input
                        type="text"
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        className="bg-slate-955 border border-slate-800 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-indigo-500 text-slate-200 flex-1"
                      />
                      <button
                        onClick={() => handleUpdateCategory(cat.id)}
                        className="bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 rounded-lg text-[10px] font-semibold text-white flex items-center cursor-pointer"
                      >
                        <i className="fa-solid fa-check text-[9px] mr-1"></i> Save
                      </button>
                      <button
                        onClick={() => { setEditingCatId(null); setEditingCatName(""); }}
                        className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg text-[10px] font-semibold text-slate-300 flex items-center cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : pendingDeleteCatId === cat.id ? (
                    <div className="flex items-center justify-between w-full bg-rose-500/10 border border-rose-500/30 p-2 rounded-xl">
                      <span className="text-xs text-rose-300 font-medium">Delete this category and subcategories?</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="bg-rose-600 hover:bg-rose-500 text-white text-[10px] px-2.5 py-1 rounded-lg font-bold"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setPendingDeleteCatId(null)}
                          className="bg-slate-800 text-slate-300 text-[10px] px-2.5 py-1 rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        <i className="fa-solid fa-folder text-indigo-400 text-xs"></i>
                        <span className="font-bold text-slate-100">{cat.name}</span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => { setEditingCatId(cat.id); setEditingCatName(cat.name); }}
                          title="Rename Category"
                          className="text-xs text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
                        >
                          <i className="fa-solid fa-pen text-[10px]"></i>
                        </button>
                        <button
                          onClick={() => setPendingDeleteCatId(cat.id)}
                          title="Delete Category"
                          className="text-xs text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <i className="fa-solid fa-trash text-[10px]"></i>
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Subcategories */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    {t("subcategories")}
                  </span>
                  {cat.subCategories && cat.subCategories.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {cat.subCategories.map(sub => (
                        <div
                          key={sub.id}
                          className="flex justify-between items-center bg-slate-955/40 border border-slate-900 px-2.5 py-1.5 rounded-lg group"
                        >
                          {editingSubId === sub.id ? (
                            <div className="flex items-center space-x-1.5 w-full">
                              <input
                                type="text"
                                value={editingSubName}
                                onChange={(e) => setEditingSubName(e.target.value)}
                                className="bg-slate-955 border border-slate-800 rounded px-2 py-0.5 text-xs text-slate-200 focus:outline-none flex-1"
                              />
                              <button
                                onClick={() => handleUpdateSubCategory(sub.id)}
                                className="bg-emerald-600 hover:bg-emerald-500 px-2 py-0.5 rounded text-[10px] text-white flex items-center cursor-pointer"
                              >
                                <i className="fa-solid fa-check text-[9px]"></i>
                              </button>
                              <button
                                onClick={() => { setEditingSubId(null); setEditingSubName(""); }}
                                className="bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded text-[10px] text-slate-300 flex items-center cursor-pointer"
                              >
                                <i className="fa-solid fa-xmark text-[9px]"></i>
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="text-xs text-slate-300">{sub.name}</span>
                              <div className="flex space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => { setEditingSubId(sub.id); setEditingSubName(sub.name); }}
                                  className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer p-0.5"
                                >
                                  <i className="fa-solid fa-pen text-[9px]"></i>
                                </button>
                                <button
                                  onClick={() => handleDeleteSubCategory(sub.id)}
                                  className="text-[10px] text-slate-400 hover:text-rose-400 cursor-pointer p-0.5"
                                >
                                  <i className="fa-solid fa-trash text-[9px]"></i>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 italic py-1">{t("noSubDef")}</div>
                  )}
                </div>

                {/* Quick Add Subcategory Form */}
                <div className="mt-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={t("newSubPlaceholder")}
                      value={newSubName[cat.id] || ""}
                      onChange={(e) => setNewSubName({ ...newSubName, [cat.id]: e.target.value })}
                      onKeyDown={(e) => { if (e.key === "Enter") handleCreateSubCategory(cat.id); }}
                      className="flex-1 bg-slate-955 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                    />
                    <button
                      onClick={() => handleCreateSubCategory(cat.id)}
                      className="bg-slate-850 hover:bg-indigo-600 text-slate-300 hover:text-white p-2.5 rounded-xl border border-slate-800 hover:border-indigo-600 transition-all cursor-pointer"
                    >
                      <i className="fa-solid fa-plus text-[10px]"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-900/20 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
            <p>{t("noCatFound")}</p>
            <p className="text-xs text-slate-600 mt-1">{t("useFormInit")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default React.memo(CategoryMaster);

