
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import Navbar from "../Navbar/Navbar.jsx";
import SearchBar from "../Searchbar/Searchbar.jsx";
import Pagination from "../Pagination/Pagination.jsx";
import ProblemCard from "../ProblemCard/ProblemCard.jsx";
import {API_URL} from "../../config.js"
import "./Dashboard.css";

import {
    fetchDashboardData,
    setDashboardData
} from "../../features/dashboardSlice";

const Dashboard = () => {
    const dispatch = useDispatch();

    const [allProblems, setAllProblems] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const getDashboardData = async () => {
            const result = await dispatch(fetchDashboardData());

            if (fetchDashboardData.fulfilled.match(result)) {
                dispatch(setDashboardData(result.payload));
            }
        };

        getDashboardData();
    }, [dispatch]);

    useEffect(() => {
        if (isSearching) return;

        const fetchAllProblems = async () => {
            try {
                const res = await fetch(
                    `${API_URL}/?page=${page}&limit=20`
                );

                const data = await res.json();

                setAllProblems(data.Problems || []);
                setTotalPages(data.totalPages || 1);
            } catch (err) {
                console.error("Failed to fetch problems:", err);
            }
        };

        fetchAllProblems();
    }, [page, isSearching]);

    return (
        <div className="dashboard">
            <Navbar />

            <main className="dashboard-content">

                {/* Search Section */}
                <div className="dashboard-search">
                    <SearchBar
                        onSearchChange={(active) => setIsSearching(active)}
                    />
                </div>


                {/* Problems */}
                {!isSearching && (
                    <>
                        {/*Hero section vado code.... */}
                        <section className="dashboard-intro">
                            <div className="intro-content">
                                <span className="intro-tag">
                                    YOUR DSA JOURNEY STARTS HERE
                                </span>

                                <h1>
                                    Find 6000+ DSA <span>Questions...</span>
                                </h1>

                                <p>
                                    Search smarter, practice consistently, and
                                    turn every problem into progress.
                                </p>
                            </div>

                            <div className="intro-decoration">
                                <span className="code-symbol">{"</>"}</span>
                            </div>
                        </section>
                        <div className="problem-section-heading">
                            <div>
                                <h2>Explore Problems</h2>
                                <p>
                                    Pick a problem and keep building your skills.
                                </p>
                            </div>

                            <span className="problem-page-label">
                                Page {page} of {totalPages}
                            </span>
                        </div>

                        <div className="problems-list">
                            {allProblems.map((p) => (
                                <ProblemCard
                                    key={p.Pid}
                                    problemId={p.Pid}
                                    platform={p.Platform_name}
                                    title={p.Title}
                                    link={p.Link}
                                />
                            ))}
                        </div>

                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onPageChange={(newPage) => setPage(newPage)}
                        />
                    </>
                )}

            </main>
        </div>
    );
};

export default Dashboard;
