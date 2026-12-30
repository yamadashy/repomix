export const Message = (text: string) => (
  <p>Read "this" // don't skip {text}</p>
);

export class Greeting extends React.Component {
  render() {
    return <span>Hello</span>;
  }
}

export const identity = <T,>(x: T) => x;
