import React, { useState } from "react";
import { useAppContext } from "../hooks/UseAppContext.jsx";

const ModifyLocation = () => {
    const { location, setLocation } = useAppContext();
    const [selectedState, setSelectedState] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [stateSearch, setStateSearch] = useState("");
    const [districtSearch, setDistrictSearch] = useState("");

    // ------------------- HANDLERS -------------------
    const handleStateSelect = (state) => {
        setSelectedState(state);
        setSelectedDistrict(null);
    };

    const handleStateEdit = (id) =>
        setLocation((prev) => ({
            ...prev,
            states: prev.states.map((s) => (s.id === id ? { ...s, editing: true } : s)),
        }));

    const handleStateChange = (id, value) =>
        setLocation((prev) => ({
            ...prev,
            states: prev.states.map((s) => (s.id === id ? { ...s, name: value } : s)),
        }));

    const handleStateSave = (id) =>
        setLocation((prev) => ({
            ...prev,
            states: prev.states.map((s) => (s.id === id ? { ...s, editing: false } : s)),
        }));

    const handleStateDelete = (id) => {
        setLocation((prev) => ({
            states: prev.states.filter((s) => s.id !== id),
            districts: prev.districts.filter((d) => d.stateId !== id),
            constituencies: prev.constituencies.filter((c) => !prev.districts.some((d) => d.id === c.districtId && d.stateId === id)),
        }));
        if (selectedState?.id === id) setSelectedState(null);
    };

    const handleStateAdd = () => {
        const name = prompt("Enter new State name");
        if (name) {
            const newState = { id: Date.now(), name };
            setLocation((prev) => ({ ...prev, states: [...prev.states, newState] }));
        }
    };

    // -------------------- DISTRICTS --------------------
    const handleDistrictSelect = (district) => setSelectedDistrict(district);

    const handleDistrictEdit = (id) =>
        setLocation((prev) => ({
            ...prev,
            districts: prev.districts.map((d) => (d.id === id ? { ...d, editing: true } : d)),
        }));

    const handleDistrictChange = (id, value) =>
        setLocation((prev) => ({
            ...prev,
            districts: prev.districts.map((d) => (d.id === id ? { ...d, name: value } : d)),
        }));

    const handleDistrictSave = (id) =>
        setLocation((prev) => ({
            ...prev,
            districts: prev.districts.map((d) => (d.id === id ? { ...d, editing: false } : d)),
        }));

    const handleDistrictDelete = (id) => {
        setLocation((prev) => ({
            ...prev,
            districts: prev.districts.filter((d) => d.id !== id),
            constituencies: prev.constituencies.filter((c) => c.districtId !== id),
        }));
        if (selectedDistrict?.id === id) setSelectedDistrict(null);
    };

    const handleDistrictAdd = () => {
        if (!selectedState) return alert("Select a State first");
        const name = prompt("Enter new District name");
        if (name) {
            const newDistrict = { id: Date.now(), name, stateId: selectedState.id };
            setLocation((prev) => ({ ...prev, districts: [...prev.districts, newDistrict] }));
        }
    };

    // -------------------- CONSTITUENCIES --------------------
    const handleConstituencyEdit = (id) =>
        setLocation((prev) => ({
            ...prev,
            constituencies: prev.constituencies.map((c) => (c.id === id ? { ...c, editing: true } : c)),
        }));

    const handleConstituencyChange = (id, value) =>
        setLocation((prev) => ({
            ...prev,
            constituencies: prev.constituencies.map((c) => (c.id === id ? { ...c, name: value } : c)),
        }));

    const handleConstituencySave = (id) =>
        setLocation((prev) => ({
            ...prev,
            constituencies: prev.constituencies.map((c) => (c.id === id ? { ...c, editing: false } : c)),
        }));

    const handleConstituencyDelete = (id) =>
        setLocation((prev) => ({
            ...prev,
            constituencies: prev.constituencies.filter((c) => c.id !== id),
        }));

    const handleConstituencyAdd = () => {
        if (!selectedDistrict) return alert("Select a District first");
        const name = prompt("Enter new Constituency name");
        if (name) {
            const newConstituency = { id: Date.now(), name, districtId: selectedDistrict.id };
            setLocation((prev) => ({
                ...prev,
                constituencies: [...prev.constituencies, newConstituency],
            }));
        }
    };

    return (
        <div className="flex flex-col gap-10 p-6 rounded-xl shadow-lg bg-black w-full mt-5">
            <h2 className="text-3xl font-bold text-zinc-100">Add, Edit or Delete Locations</h2>

            <div className="flex gap-5 overflow-x-auto">
                {/* STATES */}
                <div className="flex flex-col flex-1 gap-2 border rounded-lg p-4 shadow-sm bg-zinc-900 min-w-[250px]">
                    <h3 className="font-semibold text-lg mb-2 text-zinc-100">States</h3>
                    <input
                        type="text"
                        placeholder="Search State..."
                        className="mb-2 px-2 py-1 rounded border w-full bg-zinc-800 text-zinc-100"
                        value={stateSearch}
                        onChange={(e) => setStateSearch(e.target.value)}
                    />
                    <div className="flex flex-col gap-2 max-h-64 min-h-[80px] overflow-y-auto">
                        {location.states
                            .filter((s) => s.name.toLowerCase().includes(stateSearch.toLowerCase()))
                            .map((state) => (
                                <div
                                    key={state.id}
                                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded cursor-pointer transition-colors
                  ${selectedState?.id === state.id ? "bg-zinc-700" : "hover:bg-zinc-700"}`}
                                    onClick={() => setSelectedState(state)}
                                >
                                    <span className="text-zinc-100">{state.name}</span>
                                    <div className="flex gap-1">
                                        <button className="bg-blue-500 text-white px-2 rounded hover:bg-blue-600">Edit</button>
                                        <button className="bg-red-500 text-white px-2 rounded hover:bg-red-600">Delete</button>
                                    </div>
                                </div>
                            ))}
                    </div>
                    <button className="mt-2 bg-gray-800 text-white px-4 py-1 rounded hover:bg-gray-900">Add State</button>
                </div>

                {/* DISTRICTS */}
                <div className="flex flex-col flex-1 gap-2 border rounded-lg p-4 shadow-sm bg-zinc-900 min-w-[250px]">
                    <h3 className="font-semibold text-lg mb-2 text-zinc-100">Districts</h3>
                    {selectedState && (
                        <input
                            type="text"
                            placeholder="Search District..."
                            className="mb-2 px-2 py-1 rounded border w-full bg-zinc-800 text-zinc-100"
                            value={districtSearch}
                            onChange={(e) => setDistrictSearch(e.target.value)}
                        />
                    )}
                    <div className="flex flex-col gap-2 max-h-64 min-h-[80px] overflow-y-auto">
                        {selectedState ? (
                            location.districts
                                .filter((d) => d.stateId === selectedState.id && d.name.toLowerCase().includes(districtSearch.toLowerCase()))
                                .map((district) => (
                                    <div
                                        key={district.id}
                                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded cursor-pointer transition-colors
                    ${selectedDistrict?.id === district.id ? "bg-zinc-700" : "hover:bg-zinc-700"}`}
                                        onClick={() => setSelectedDistrict(district)}
                                    >
                                        <span className="text-zinc-100">{district.name}</span>
                                        <div className="flex gap-1">
                                            <button className="bg-blue-500 text-white px-2 rounded hover:bg-blue-600">Edit</button>
                                            <button className="bg-red-500 text-white px-2 rounded hover:bg-red-600">Delete</button>
                                        </div>
                                    </div>
                                ))
                        ) : (
                            <span className="text-zinc-400">Select a State first</span>
                        )}
                    </div>
                    {selectedState && <button className="mt-2 bg-gray-800 text-white px-4 py-1 rounded hover:bg-gray-900">Add District</button>}
                </div>

                {/* CONSTITUENCIES */}
                <div className="flex flex-col flex-1 gap-2 border rounded-lg p-4 shadow-sm bg-zinc-900 min-w-[250px]">
                    <h3 className="font-semibold text-lg mb-2 text-zinc-100">Constituencies</h3>
                    {selectedDistrict && (
                        <input
                            type="text"
                            placeholder="Search Constituency..."
                            className="mb-2 px-2 py-1 rounded border w-full bg-zinc-800 text-zinc-100"
                            value={constituencySearch}
                            onChange={(e) => setConstituencySearch(e.target.value)}
                        />
                    )}
                    <div className="flex flex-col gap-2 max-h-64 min-h-[80px] overflow-y-auto">
                        {selectedDistrict ? (
                            location.constituencies
                                .filter((c) => c.districtId === selectedDistrict.id && c.name.toLowerCase().includes(constituencySearch.toLowerCase()))
                                .map((constituency) => (
                                    <div key={constituency.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded cursor-pointer transition-colors hover:bg-zinc-700">
                                        <span className="text-zinc-100">{constituency.name}</span>
                                        <div className="flex gap-1">
                                            <button className="bg-blue-500 text-white px-2 rounded hover:bg-blue-600">Edit</button>
                                            <button className="bg-red-500 text-white px-2 rounded hover:bg-red-600">Delete</button>
                                        </div>
                                    </div>
                                ))
                        ) : (
                            <span className="text-zinc-400">Select a District first</span>
                        )}
                    </div>
                    {selectedDistrict && <button className="mt-2 bg-gray-800 text-white px-4 py-1 rounded hover:bg-gray-900">Add Constituency</button>}
                </div>
            </div>
        </div>
    );
};

export default ModifyLocation;
