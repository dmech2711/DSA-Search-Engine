import { useState } from "react";
import ProblemCard from "../../ProblemCard/ProblemCard"; // Path tamara folder mujab adjust karje
import "./SheetCard.css";

const SheetCard = ({ sheet, onDeleted }) => {
  const [showProblems, setShowProblems] = useState(false);

  const handleDelete = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3030/sheet/delete/${sheet.SID}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) onDeleted(sheet.SID);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  return (
    <div className="sheet-card">
      <div className="sheet-card-top">
        <h3>{sheet.Title}</h3>
        <div className="sheet-card-btns">
          <button onClick={() => setShowProblems(!showProblems)}>
            👁️‍🗨️
          </button>
          <button className="del-btn" onClick={handleDelete}>
            🗑️
          </button>
        </div>
      </div>

      {showProblems && (
        <div className="sheet-problems">
          {(sheet.problems || []).map((item, i) => {
            const p = item.problem || item;
            return <ProblemCard 
                    key={sheet.Sid}
                    problemId={p.Pid}
                    platform={p.Platform_name}
                    title={p.Title}
                    link={p.Link}
                    />;
          })}
        </div>
      )}
    </div>
  );
};

export default SheetCard;