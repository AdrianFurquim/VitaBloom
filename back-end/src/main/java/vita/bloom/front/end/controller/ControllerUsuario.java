package vita.bloom.front.end.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import vita.bloom.front.end.model.ItemCarrinho;
import vita.bloom.front.end.model.Usuarios;
import vita.bloom.front.end.repository.CarrinhoRepository;
import vita.bloom.front.end.repository.UsuarioRepository;

@RestController
@CrossOrigin
public class ControllerUsuario {
    @Autowired
    UsuarioRepository usuarioRepository;

    @Autowired
    CarrinhoRepository carrinhoRepository;


    @GetMapping("/vitabloom/usuarios/listar")
    public List<Usuarios> verUsuarios() {
        return (List<Usuarios>) usuarioRepository.findAll();
    }

    @GetMapping("/vitabloom/usuarios/verificar/{email}/{senha}")
    public Usuarios verificarExistenciaUsuario(@PathVariable("email") @NonNull String email, @PathVariable("senha") @NonNull String senha){
        Iterable<Usuarios> usuarioExistenteOptional = usuarioRepository.findAll();
        for (Usuarios usuarioVerifica : usuarioExistenteOptional) {
            if (usuarioVerifica.getEmail().equals(email) && usuarioVerifica.getSenha().equals(senha)) {
                return usuarioVerifica;
            }
        }
        return null;
    }

    @GetMapping("/vitabloom/usuarios/verificar/email/{email}")
    public Usuarios verificarExistenciaEmail(@PathVariable("email") @NonNull String email){
        Iterable<Usuarios> usuarioExistenteOptional = usuarioRepository.findAll();
        for (Usuarios usuarioVerifica : usuarioExistenteOptional) {
            if (usuarioVerifica.getEmail().equals(email)) {
                return usuarioVerifica;
            }
        }
        return null;
    }

    @GetMapping("/vitabloom/usuarios/listarid/{idUsuario}")
    public Optional<Usuarios> listarUsuariosId(@PathVariable("idUsuario") @NonNull Long idUsuario){
        return usuarioRepository.findById(idUsuario);
    }

    @PostMapping("/vitabloom/usuarios/inserir")
    public Usuarios inserirUsuario(@RequestBody @NonNull Usuarios usuario){
        carrinhoRepository.save(usuario.getCarrinho());
        return usuarioRepository.save(usuario);
    }

    @PutMapping("/vitabloom/usuario/editar/{id}")
    public Usuarios editarUsuarios(@PathVariable("id") @NonNull Long idUsuario, @RequestBody @NonNull Usuarios usuarioAtualizado){
        Optional<Usuarios> usuarioExistenteOptional = usuarioRepository.findById(idUsuario);
        if (usuarioExistenteOptional.isPresent()) {
            Usuarios usuarioExistente = usuarioExistenteOptional.get();
            usuarioExistente.setCarrinho(usuarioAtualizado.getCarrinho());
            usuarioExistente.setCep(usuarioAtualizado.getCep());
            usuarioExistente.setCidade(usuarioAtualizado.getCidade());
            usuarioExistente.setCpf(usuarioAtualizado.getCpf());
            usuarioExistente.setEmail(usuarioAtualizado.getEmail());
            usuarioExistente.setEstado(usuarioAtualizado.getEstado());
            usuarioExistente.setIdUsuario(usuarioAtualizado.getIdUsuario());
            usuarioExistente.setNome(usuarioAtualizado.getNome());
            usuarioExistente.setSenha(usuarioAtualizado.getSenha());
            return usuarioRepository.save(usuarioExistente);
        } else {
            return null; 
        }
    }

    @PutMapping("/vitabloom/usuario/adicionaritem/{id}")
    public Usuarios adicionaItemAoCarrinhoUsuario(@PathVariable("id") @NonNull Long idUsuario, @RequestBody @NonNull ItemCarrinho itensAdicionar) {
        Optional<Usuarios> usuarioExistenteOptional = usuarioRepository.findById(idUsuario);
        if (usuarioExistenteOptional.isPresent()) {
            Usuarios usuarioExistente = usuarioExistenteOptional.get();
            List<ItemCarrinho> itensCarrinho = usuarioExistente.getCarrinho().getItens();
            boolean produtoExistente = false;
            for (ItemCarrinho itemCarrinho : itensCarrinho) {
                if (itemCarrinho.getProduto().getIdProduto().equals(itensAdicionar.getProduto().getIdProduto())) {
                    itemCarrinho.setQuantidade(itemCarrinho.getQuantidade() + itensAdicionar.getQuantidade());
                    produtoExistente = true;
                    break;
                }
            }
            if (!produtoExistente) {
                usuarioExistente.addItemCarrinho(itensAdicionar);
            }
            return usuarioRepository.save(usuarioExistente);
        }
        return null;
    }

    @PutMapping("/vitabloom/usuario/removeitem/{idUsuario}/{idItem}")
    public Usuarios removeItemAoCarrinhoUsuario(@PathVariable("idUsuario") @NonNull Long idUsuario, @PathVariable("idItem") @NonNull Long idItem){
        Optional<Usuarios> usuarioExistenteOptional = usuarioRepository.findById(idUsuario);
        if (usuarioExistenteOptional.isPresent()) {
            Usuarios usuarioExistente = usuarioExistenteOptional.get();
            usuarioExistente.removeItemCarrinhoById(idItem);
            return usuarioRepository.save(usuarioExistente);
        } else{
            return null;
        }
    }
    
    @DeleteMapping("/vitabloom/usuario/delete/{id}")
    public String removeUsuario(@PathVariable("id") @NonNull Long idUsuario){
        if(usuarioRepository.existsById(idUsuario)){
            usuarioRepository.deleteById(idUsuario);
            return "Usuario removido com sucesso!";
        }else{
            return "Usuario de ID não encontrado, insira outro ID porfavor";
        }
    }

}
