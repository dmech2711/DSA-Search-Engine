
import { useDispatch, useSelector } from "react-redux";

import {toggleSolvedProblem} from "../../features/dashboardSlice";
import './ProblemCard.css';

import leetcodeLogo from "./Logos/leetcode.png";
import codeforcesLogo from "./Logos/codeforces.png";
import { toast } from "react-toastify";

const ProblemCard = ({ problemId, platform, title, link }) => {

    const dispatch = useDispatch();

    const solvedProblems = useSelector(
        (state) => state.dashboard.solvedProblems
    );

    // Check whether this problem is solved
    const isSolved = solvedProblems.includes(problemId);

    // Platform logo
    const platformLogo = {
        leetcode: leetcodeLogo,
        codeforces: codeforcesLogo
    };

    const logo = platformLogo[platform?.toLowerCase()];

    // Handle checkbox toggle
    const handleToggle = async (e) => {

        const solved = e.target.checked;

        try {

            await dispatch(
                toggleSolvedProblem({
                    PID: problemId,
                    solved: solved
                })
            ).unwrap();
            if(solved) toast.success("Problem marked as solved...");
            else toast.error("Problem marked as unsolved...");

        } catch (error) {

            console.error("Failed to update solved status:", error);

        }

    };

    return (

        <div className={`problem-card ${isSolved ? "solved" : ""}`}>

            {/* Platform and Title */}
            <div className="problem-info">

                <div className="platform-logo">

                    {logo ? (
                        <img
                            src={logo}
                            alt={`${platform} logo`}
                        />
                    ) : (
                        <span>{platform}</span>
                    )}

                </div>

                <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="problem-title"
                >
                    {title}
                </a>

            </div>

            {/* Solved Checkbox */}
            <div className="problem-status">

                <label className="solved-checkbox">

                    <input
                        type="checkbox"
                        checked={isSolved}
                        onChange={handleToggle}
                    />

                    <span>Solved</span>

                </label>

            </div>

        </div>

    );

};

export default ProblemCard;
