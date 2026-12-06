import {BookOpen} from 'lucide-react';
import modules from './quant-practice.json';
import brainstellarCatalog from './brainstellar.json';

type Problem = {problem: string; hint: string; solution: string};
type Module = {goal: string; reference: string; problems: Problem[]};
export const quantPractice: Record<string, Module> = modules;

const puzzleById: Record<string, {title: string; difficulty: string}> = brainstellarCatalog.puzzles;
const puzzleIdsByTopic: Record<string, number[]> = brainstellarCatalog.topics;
const harvard = ['Harvard Stat 110 practice sets', 'https://stat110.hsites.harvard.edu/strategic-practice-problems'];
const janeStreet = ['Jane Street Probability & Markets', 'https://www.janestreet.com/probability-markets/'];
const archive = ['Jane Street puzzle archive', 'https://www.janestreet.com/puzzles/archive/'];
const references: Record<string, string[][]> = {
  bayes: [harvard],
  count: [harvard],
  ev: [janeStreet],
  order: [harvard],
  geom: [harvard],
  markov: [harvard],
  walk: [harvard],
  collect: [harvard],
  clocks: [harvard],
  stop: [janeStreet],
  game: [archive],
  markets: [janeStreet],
  stats: [harvard],
  logic: [archive],
  mock: [janeStreet],
};
const books = [
  ['Frederick Mosteller · Fifty Challenging Problems in Probability', 'https://store.doverpublications.com/products/9780486134963'],
  ['Xinfeng Zhou · A Practical Guide to Quantitative Finance Interviews', 'https://books.google.com/books/about/A_Practical_Guide_To_Quantitative_Financ.html?id=QYSMzQEACAAJ'],
];

export default function Practice({topicId, module}: {topicId: string; module: Module}) {
  const puzzleIds = puzzleIdsByTopic[topicId];
  return <section id="practice-set" className="practiceSet" aria-labelledby="practice-title">
    <h2 id="practice-title"><BookOpen size={22}/> Practice set</h2>
    <p className="practiceGuide">Try all three before marking this topic learned. Explain your assumptions and solve the last one aloud.</p>
    <ol>{module.problems.map(({problem,hint,solution},index)=>
      <li className="practiceQuestion" key={problem}>
        <h3>Problem {index+1}</h3>
        <p>{problem}</p>
        <details><summary>Hint</summary><p>{hint}</p></details>
        <details><summary>Worked solution</summary><p>{solution}</p></details>
      </li>)}</ol>
    <details className="practiceSources">
      <summary>Extra practice and references</summary>
      <h3>Brainstellar <small>{puzzleIds.length} puzzles</small></h3>
      <ul className="brainstellarLinks">{puzzleIds.map(id=>{
        const {title,difficulty} = puzzleById[id];
        return <li key={id}>
          <a href={brainstellarCatalog.source+'puzzles/'+id} target="_blank" rel="noopener noreferrer">
            <span>{title}</span><small>{difficulty}</small>
          </a>
        </li>;
      })}</ul>
      <h3>Other references</h3>
      <ul>{[...references[module.reference], ...books].map(([name,url])=>
        <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>
      )}</ul>
    </details>
  </section>;
}
