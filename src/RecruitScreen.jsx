import React from "react";
import "./recruit.css";

export default function RecruitScreen({ candidates, friends, moves, onChoose }) {
  return (
    <section className="recruitScreen" aria-labelledby="recruit-title">
      <div className="recruitHeading">
        <small>ENCOUNTER WON</small>
        <h1 id="recruit-title">Choose a new friend</h1>
        <p>Only one can join your crew. Compare their role and toolkit before choosing.</p>
      </div>
      <div className="recruitCards">
        {candidates.map((id) => {
          const friend = friends[id];
          return (
            <article className={`recruitCard recruit-${id}`} key={id}>
              <div className="recruitPortrait" aria-label={`${friend.name} portrait`}>
                <div className={`pixel ${friend.sprite}`} />
              </div>
              <div className="recruitIdentity">
                <h2>{friend.name}</h2>
                <span>{friend.role}</span>
                <p>{friend.bio}</p>
              </div>
              <div className="recruitStat">
                <span>COMPOSURE</span><b>{friend.max}</b>
                <meter min="0" max="110" value={friend.max} />
              </div>
              <div className="recruitMoves">
                {friend.moves.map((moveId) => (
                  <div key={moveId}>
                    <i className={moves[moveId].kind.toLowerCase()}>{moves[moveId].kind}</i>
                    <b>{moves[moveId].name}</b>
                    <small>{moves[moveId].desc}</small>
                  </div>
                ))}
              </div>
              <button onClick={() => onChoose(id)}>
                Choose {friend.name} <b>›</b>
              </button>
            </article>
          );
        })}
      </div>
      <p className="recruitTip">Friends can switch in during battle, bringing fresh Composure and different move types.</p>
    </section>
  );
}
