import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Camera} from '../componentes/Camera';

// Etapa 1: só confirma que a sua imagem de referência entra num MP4 vertical com movimento de câmera
export const Teste = () => (
  <AbsoluteFill style={{background: 'linear-gradient(#3a2418, #120b08)'}}>
    <Camera>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center'}}>
        <Img src={staticFile('characters/bryan/identity/bryan.png')} style={{width: '100%'}} />
      </AbsoluteFill>
    </Camera>
  </AbsoluteFill>
);
