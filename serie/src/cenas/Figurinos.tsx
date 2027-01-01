import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill} from 'remotion';
import {parado} from '../animacao/movimentos';
import {guardaRoupa} from '../figurinos';
import {elenco} from '../personagens';
import {Boneco} from '../personagens/Boneco';

// Prancha de aprovação: o mesmo Bryan com todos os figurinos
export const Figurinos = () => (
  <AbsoluteFill style={{backgroundColor: '#dfe3e8', flexDirection: 'row', flexWrap: 'wrap'}}>
    {guardaRoupa.bryan.map((f) => (
      <div key={f.id} style={{width: 400, height: 900, position: 'relative'}}>
        <ThreeCanvas width={400} height={900} orthographic camera={{position: [0, 0, 5], zoom: 420}}>
          <hemisphereLight args={['#ffffff', '#8a8f98', 2]} />
          <directionalLight position={[2, 3, 4]} intensity={2} />
          <Boneco personagem={elenco.bryan} pose={parado(0)} figurino={f.id} posicao={[0, -0.78, 0]} giro={0.25} />
        </ThreeCanvas>
        <div style={{position: 'absolute', bottom: 12, width: '100%', textAlign: 'center', fontFamily: 'Arial, sans-serif', color: '#1c222b'}}>
          <div style={{fontSize: 30, fontWeight: 700}}>{f.nome}</div>
          <div style={{fontSize: 21}}>{f.id}{f.aprovado ? ' (aprovado)' : ''}</div>
        </div>
      </div>
    ))}
  </AbsoluteFill>
);
