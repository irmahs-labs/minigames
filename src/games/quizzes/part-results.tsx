import { useLanguage } from "../../lib/language";
import { partOutcomes, partScores, percent, pieSlices } from "./quiz";
import type { Quiz, Scores } from "./quiz";

interface PartResultsProps {
  quiz: Quiz;
  scores: Scores;
}

/**
 * Each part of a quiz with parts, side by side where the pie would be: the
 * part, its result, how the answers split between its results, and what the
 * result means.
 */
export const PartResults = ({ quiz, scores }: PartResultsProps) => {
  const language = useLanguage();

  return (
    <ul className="quiz__parts">
      {partOutcomes(quiz, scores).map(({ part, result }) => (
        <li key={part.id} className="quiz__part">
          <p className="kicker">{part.name[language]}</p>
          <h3 className="display quiz__part-name">{result.name[language]}</h3>
          <p className="quiz__part-split">
            {pieSlices(quiz, partScores(part, scores))
              .map(
                (slice) =>
                  `${quiz.results[slice.id]?.name[language] ?? ""} ${percent(slice.share)}%`
              )
              .join(" · ")}
          </p>
          <p className="quiz__part-about">{result.about[language]}</p>
        </li>
      ))}
    </ul>
  );
};
