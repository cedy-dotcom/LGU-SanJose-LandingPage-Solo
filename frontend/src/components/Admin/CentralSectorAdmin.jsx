const CentralSectorAdmin = () => {
  return (
    <div>

      {/* Top Header Section */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Central Sector</h1>

        <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/80 transition">
          + Add
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-base-100 p-6 rounded-lg shadow">
        <p>This is the Central Sector admin interface.</p>
      </div>

    </div>
  );
};

export default CentralSectorAdmin;