import Engine from './core/engine';
import XmasMan from './entities/xmasman/xmasman';
import Wall from './entities/wall/wall';
import Candy from './entities/candy/candy';
import Cherry from './entities/cherry/cherry';

const man = new XmasMan({
    animationSequence: [
        {
            frame: 0,
            duration: 500 / 3
        },
        {
            frame: 1,
            duration: 100
        },
        {
            frame: 1,
            duration: 500
        },
        {
            frame: 0,
            duration: 5_000
        }
    ],
});
const wall = new Wall({
    x: 50,
    y: 50,
    width: 50,
    height: 50
});
const candy = new Candy({
    x: 200,
    y: 200,
});

const cherry = new Cherry({
    x: 300,
    y: 300
}); 

const engine = Engine.getInstance();
engine.addEntity(man);
engine.addEntity(wall);
engine.addEntity(candy);
engine.addEntity(cherry);

engine.start();