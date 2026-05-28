import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MatTableDataSource } from '@angular/material/table';
import { DatosAlumno } from '../../interfaces/usuarios-interfaces';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthServices } from '../../services/auth-services';
import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';


@Component({
  selector: 'app-alumnos-screen',
  imports: [...SHARED_IMPORTS],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit, AfterViewInit {

  public name_user = '';
  public rol = '';
  public lista_alumnos: any[] = [];

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'email',
    'fecha_nacimiento',
    'telefono',
    'ocupacion',
    'direccion',
    'sexo',
    'editar',
    'eliminar'

  ];

  dataSource = new MatTableDataSource<DatosAlumno>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private authService: AuthServices,
    private alumnosService: AlumnosService,
    private notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserGroup();
    this.obtenerAlumnos();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.configurarOrdenamiento();
  }

  public configurarOrdenamiento(): void {
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'nombre':
          return (item.first_name + ' ' + item.last_name).toLowerCase();

        default:
          return (item as any)[property];
      }
    };
  }

  public obtenerAlumnos(): void {
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {

        const data = response.map((usuario: any) => ({
          ...usuario,
          first_name: usuario.user.first_name,
          last_name: usuario.user.last_name,
          email: usuario.user.email
        }));

        this.lista_alumnos = data;

        // SOLO actualizar data
        this.dataSource.data = data;

      },
      error: () => {
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      }
    });
  }

  public goEditar(idUser: number) {
    this.router.navigate(['/registro-usuarios', 'alumno', idUser]);
  }

  public delete(idUser: number): void {
  const dialogRef = this.dialog.open(EliminarUserModal, {
    data: { id: idUser, rol: 'alumno' },
    height: '288px',
    width: '328px',
  }); 

  dialogRef.afterClosed().subscribe(result => {
    if (result?.isDelete) {
      this.obtenerAlumnos();
      this.notificationService.success('Alumno eliminado correctamente');
    } else {
      this.notificationService.error('Alumno no eliminado');
    }
  });
}
}