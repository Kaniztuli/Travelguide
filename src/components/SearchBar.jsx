// SearchBar component: a box where visitors type a destination name.
// It does not keep the text itself. The parent component (Destinations.jsx)
// gives it the text and a function to update it. These are called "props".

function SearchBar({ searchTerm, setSearchTerm }) {
  return (
    <div className="search-box">
      <input
        type="text"
        className="form-control"
        placeholder="🔍 Search destinations (e.g. Sylhet)"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
    </div>
  );
}

export default SearchBar;