
import { useState } from "react";
import ProblemCard from "../ProblemCard/ProblemCard.jsx";
import { API_URL } from "../../config.js";
import "./Searchbar.css";


const Searchbar = ({onSearchChange}) => {

    const [search, setSearch] = useState("");
    const [problems, setProblems] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);

    const handleClick = async () => {

        if (!search.trim()) return;

        try {

            const res = await fetch(`${API_URL}/search`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    query: search.trim()
                })
            });

            if (!res.ok) {
                throw new Error("Search request failed");
            }

            const data = await res.json();

            setProblems(data.ProblemList || []);
            setHasSearched(true);
            onSearchChange?.(true);

        } catch (err) {

            console.error("Error:", err);
            setProblems([]);
            setHasSearched(true);
            onSearchChange?.(true);

        }

    };

    return (

        <div>

            {/* Search Bar */}

            <div className="search-container">

                <input
                    type="text"
                    placeholder="Search problems by title, topic..."
                    value={search}
                    onChange={(e) => {
                        const value = e.target.value;

                        setSearch(value);

                        if (!value.trim()) {
                            setProblems([]);
                            setHasSearched(false);
                            onSearchChange?.(false);
                        }
                    }}
                />

                <button onClick={handleClick}>
                    Search
                </button>

            </div>


            {/* Search Results Heading */}

            {hasSearched && (

                <div className="search-results-header">

                    <h3>Search Results</h3>

                    <span>
                        {problems.length} problems found
                    </span>

                </div>

            )}


            {/* Problem Cards */}

            <div className="question-list">

                {problems.map((problem) => (

                    <ProblemCard
                        key={problem.Pid}
                        problemId={problem.Pid}
                        platform={problem.Platform_name}
                        title={problem.Title}
                        link={problem.Link}
                    />

                ))}

                {hasSearched && problems.length === 0 && (
                    <p className="no-results">
                        No problems found. Try another search.
                    </p>
                )}

            </div>

        </div>

    );

};

export default Searchbar;
